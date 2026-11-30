
class CheckedInState {
    constructor() {
        this.name = "Checked In";
    }

    checkOut(reservation) {
        reservation.status = "Completed";
        return reservation;
    }
}

module.exports = CheckedInState;
