
const Reservation = require("../domain/Reservation");
const DepositRecord = require("../domain/DepositRecord");

class ReservationService {
    constructor(reservationRepository, operatingHours = null) {
    this.reservationRepository = reservationRepository;
    this.operatingHours = operatingHours;
}

    // CREATE A RESERVATION
    createReservation(reservationData) {
        const startTime = new Date(reservationData.startTime);
        const endTime = new Date(reservationData.endTime);
        const now = new Date();

        // 1. Check that the dates are valid
        if (
            isNaN(startTime.getTime()) ||
            isNaN(endTime.getTime())
        ) {
            throw new Error("Invalid reservation dates.");
        }

        // 2. Start time must be before end time
        if (startTime >= endTime) {
            throw new Error("Start time must be before end time.");
        }

        // 3. Reservations cannot exceed 6 hours
        const durationInHours =
            (endTime - startTime) / (1000 * 60 * 60);

        if (durationInHours > 6) {
            throw new Error("Reservations cannot exceed 6 hours.");
        }

        // 4. Reservations cannot start in the past
        if (startTime < now) {
            throw new Error("Cannot reserve a parking space in the past.");
        }

        // 5. Reservations can only be made up to 24 hours ahead
const hoursUntilStart =
    (startTime - now) / (1000 * 60 * 60);

if (hoursUntilStart > 24) {
    throw new Error(
        "Reservations can only be made up to 24 hours in advance."
    );
}

       
        // 6. Check campus operating hours
        if (
            this.operatingHours &&
            !this.operatingHours.isWithinOperatingHours(startTime, endTime)
        ) {
            throw new Error(
                "Reservation must be within campus operating hours."
            );
        }

        const existingReservations =
            this.reservationRepository.findAll();

        // 6. Each user can have only one open reservation
        const hasOpenReservation = existingReservations.some(
            reservation =>
                reservation.userId === reservationData.userId &&
                ["Reserved", "Checked In"].includes(reservation.status)
        );

        if (hasOpenReservation) {
            throw new Error("User already has an open reservation.");
        }

        // 7. Prevent overlapping reservations for the same space
        const hasConflict = existingReservations.some(reservation => {
            const isSameSpace =
                reservation.parkingSpaceId === reservationData.parkingSpaceId;

            const isOpen =
                ["Reserved", "Checked In"].includes(reservation.status);

            const overlaps =
                startTime < new Date(reservation.endTime) &&
                endTime > new Date(reservation.startTime);

            return isSameSpace && isOpen && overlaps;
        });

        if (hasConflict) {
            throw new Error(
                "This parking space is already reserved during that time."
            );
        }

        // 8. Create and save the reservation
        const reservation = new Reservation({
    ...reservationData,
    startTime,
    endTime,
    status: "Reserved",
    depositStatus: "Held",
    depositAmount: 1
});

reservation.depositRecord = new DepositRecord({
    id: `D-${reservation.id}`,
    reservationId: reservation.id,
    amount: reservation.depositAmount,
    status: "Held"
});

        return this.reservationRepository.save(reservation);
    }

   // CANCEL A RESERVATION
cancelReservation(reservationId) {
    const reservation =
        this.reservationRepository.findById(reservationId);

    // 1. Check whether the reservation exists
    if (!reservation) {
        throw new Error("Reservation not found.");
    }

    // 2. Only reservations awaiting arrival can be cancelled
    if (reservation.status !== "Reserved") {
        throw new Error(
            "Only reservations that have not been checked in can be cancelled."
        );
    }

    const now = new Date();

    // 3. Create a deposit record if one does not exist
    if (!reservation.depositRecord) {
        reservation.depositRecord = new DepositRecord({
            id: `D-${reservation.id}`,
            reservationId: reservation.id,
            amount: reservation.depositAmount || 1,
            status: "Held"
        });
    }

    // 4. Early cancellation: refund; late cancellation: retain
    if (now < new Date(reservation.startTime)) {
        reservation.depositStatus = "Refunded";
        reservation.depositRecord.refund();
    } else {
        reservation.depositStatus = "Retained";
        reservation.depositRecord.retain();
    }

    // 5. Cancel through the State Pattern
    reservation.cancel();

    return this.reservationRepository.update(
        reservationId,
        reservation
    );
}
    // CHECK IN A RESERVATION
    checkInReservation(reservationId) {
        const reservation =
            this.reservationRepository.findById(reservationId);

        if (!reservation) {
            throw new Error("Reservation not found.");
        }

        if (reservation.status !== "Reserved") {
            throw new Error(
                "Only reserved bookings can be checked in."
            );
        }

        reservation.checkIn();

        return this.reservationRepository.update(
            reservationId,
            reservation
        );
    }
        // CHECK OUT A RESERVATION
    checkOutReservation(reservationId) {
        const reservation =
            this.reservationRepository.findById(reservationId);

        if (!reservation) {
            throw new Error("Reservation not found.");
        }

        if (reservation.status !== "Checked In") {
            throw new Error(
                "Only checked-in bookings can be checked out."
            );
        }

        reservation.checkOut();

        return this.reservationRepository.update(
            reservationId,
            reservation
        );
    }

       // MARK A RESERVATION AS NO-SHOW
    markNoShow(reservationId) {
        const reservation =
            this.reservationRepository.findById(reservationId);

        // 1. Check whether the reservation exists
        if (!reservation) {
            throw new Error("Reservation not found.");
        }

        // 2. Only reservations awaiting check-in can become No Show
        if (reservation.status !== "Reserved") {
            throw new Error(
                "Only reserved bookings can be marked as No Show."
            );
        }

        // 3. Check whether the 10-minute grace period has passed
        const now = new Date();
        const gracePeriodEnd =
            new Date(reservation.startTime).getTime() + 10 * 60 * 1000;

        if (now.getTime() < gracePeriodEnd) {
            throw new Error(
                "The 10-minute check-in grace period has not passed."
            );
        }
// 4. Retain the simulated deposit
reservation.depositStatus = "Retained";

if (!reservation.depositRecord) {
    reservation.depositRecord = new DepositRecord({
        id: `D-${reservation.id}`,
        reservationId: reservation.id,
        amount: reservation.depositAmount || 1,
        status: "Held"
    });
}

reservation.depositRecord.retain();

       // 5. Update the reservation status and state
reservation.status = "No Show";
reservation.setState("No Show");

        // 6. Save the updated reservation
        return this.reservationRepository.update(
            reservationId,
            reservation
        );
    }

}

module.exports = ReservationService;



