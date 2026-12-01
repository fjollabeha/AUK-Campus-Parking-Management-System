const DepositService = require("./DepositService");

class SecurityService {
    constructor(reservationService, reservationRepository, depositService = null) {
        this.reservationService = reservationService;
        this.reservationRepository = reservationRepository;
        this.depositService = depositService || new DepositService(reservationRepository);
    }

    requireSecurity(actor) {
        if (!actor || actor.role !== "SecurityPersonnel") {
            throw new Error("Security personnel access required.");
        }
    }

    verifyVehicle(reservationId, vehicleId) {
        const reservation = this.reservationRepository.findById(reservationId);
        if (!reservation) throw new Error("Reservation not found.");
        if (reservation.vehicleId !== vehicleId) {
            throw new Error("Vehicle does not match the reservation.");
        }
        return reservation;
    }

    checkIn(actor, reservationId, vehicleId) {
        this.requireSecurity(actor);
        this.verifyVehicle(reservationId, vehicleId);
        return this.reservationService.checkInReservation(reservationId);
    }

    checkOut(actor, reservationId, vehicleId) {
        this.requireSecurity(actor);
        this.verifyVehicle(reservationId, vehicleId);
        const completed = this.reservationService.checkOutReservation(reservationId);
        if (completed.depositStatus === "Held") {
            return this.depositService.refund(reservationId);
        }
        return completed;
    }

    markNoShow(actor, reservationId) {
        this.requireSecurity(actor);
        // ReservationService enforces the 10-minute grace period.
        return this.reservationService.markNoShow(reservationId);
    }
}

module.exports = SecurityService;
