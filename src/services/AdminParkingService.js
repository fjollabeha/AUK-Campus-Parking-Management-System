class AdminParkingService {
    constructor(parkingSpaceRepository, reservationRepository) {
        this.parkingSpaceRepository = parkingSpaceRepository;
        this.reservationRepository = reservationRepository;
    }

    setAvailability(actor, spaceId, available) {
        if (!actor || actor.role !== "Administrator") {
            throw new Error("Administrator access required.");
        }
        if (typeof available !== "boolean") {
            throw new Error("Availability must be a boolean.");
        }
        const space = this.parkingSpaceRepository.findById(spaceId);
        if (!space) throw new Error("Parking space not found.");
        if (!available) {
            const hasActiveReservation = this.reservationRepository.findAll().some(
                reservation => reservation.parkingSpaceId === spaceId &&
                    ["Reserved", "Checked In"].includes(reservation.status)
            );
            if (hasActiveReservation) {
                throw new Error("Cannot disable a space with an active reservation.");
            }
        }
        return this.parkingSpaceRepository.updateStatus(
            spaceId, available ? "Available" : "Unavailable"
        );
    }
}

module.exports = AdminParkingService;
