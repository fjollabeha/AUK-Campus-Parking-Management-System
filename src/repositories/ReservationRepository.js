
class ReservationRepository {
    constructor() {
        this.reservations = [];
    }

    save(reservation) {
        this.reservations.push(reservation);
        return reservation;
    }

    findById(id) {
        return this.reservations.find(
            reservation => reservation.id === id
        );
    }

    findAll() {
        return [...this.reservations];
    }

    update(id, updatedData) {
        const reservation = this.findById(id);

        if (!reservation) {
            return null;
        }

        Object.assign(reservation, updatedData);
        return reservation;
    }

    delete(id) {
        const index = this.reservations.findIndex(
            reservation => reservation.id === id
        );

        if (index === -1) {
            return false;
        }

        this.reservations.splice(index, 1);
        return true;
    }
}

module.exports = ReservationRepository;
