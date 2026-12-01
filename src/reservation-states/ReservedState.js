
class ReservedState {
    constructor() {
        this.name = "Reserved";
    }

    checkIn(reservation) {
        reservation.status = "Checked In";
        return reservation;
    }

    cancel(reservation) {
        reservation.status = "Cancelled";
        return reservation;
    }
}

module.exports = ReservedState;
