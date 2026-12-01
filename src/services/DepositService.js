const { RefundDepositPolicy, RetainDepositPolicy } = require("../policies/DepositPolicy");

class DepositService {
    constructor(reservationRepository) {
        this.reservationRepository = reservationRepository;
    }

    settle(reservationId, policy) {
        const reservation = this.reservationRepository.findById(reservationId);
        if (!reservation) throw new Error("Reservation not found.");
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
        reservation.depositStatus = result;
        return this.reservationRepository.update(reservationId, reservation);
    }

    refund(reservationId) { return this.settle(reservationId, new RefundDepositPolicy()); }
    retain(reservationId) { return this.settle(reservationId, new RetainDepositPolicy()); }
}

module.exports = DepositService;
