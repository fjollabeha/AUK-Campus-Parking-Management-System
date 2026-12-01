const { RefundDepositPolicy, RetainDepositPolicy } = require("../strategies/DepositPolicy");
const DepositRecord = require("../domain/DepositRecord");

class DepositService {
    constructor(reservationRepository) {
        this.reservationRepository = reservationRepository;
    }

    settle(reservationId, policy) {
        const reservation = this.reservationRepository.findById(reservationId);

        if (!reservation) {
            throw new Error("Reservation not found.");
        }

        if (reservation.depositStatus !== "Held") {
            throw new Error("Only held deposits can be settled.");
        }

        if (!policy || typeof policy.settle !== "function") {
            throw new Error("A valid deposit policy is required.");
        }

        const result = policy.settle();

        if (!["Refunded", "Retained"].includes(result)) {
            throw new Error("Invalid deposit settlement status.");
        }

        if (!reservation.depositRecord) {
            reservation.depositRecord = new DepositRecord({
                id: `D-${reservation.id}`,
                reservationId: reservation.id,
                amount: reservation.depositAmount,
                status: "Held"
            });
        }

        if (result === "Refunded") {
            reservation.depositRecord.refund();
        } else {
            reservation.depositRecord.retain();
        }

        reservation.depositStatus = reservation.depositRecord.status;

        return this.reservationRepository.update(reservationId, reservation);
    }

    refund(reservationId) {
        return this.settle(reservationId, new RefundDepositPolicy());
    }

    retain(reservationId) {
        return this.settle(reservationId, new RetainDepositPolicy());
    }
}

module.exports = DepositService;