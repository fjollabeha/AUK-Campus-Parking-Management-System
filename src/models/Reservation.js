
const ReservedState = require("../states/ReservedState");
const CheckedInState = require("../states/CheckedInState");
const CompletedState = require("../states/CompletedState");
const CancelledState = require("../states/CancelledState");
const NoShowState = require("../states/NoShowState");

class Reservation {
    constructor({
        id,
        userId,
        vehicleId,
        parkingSpaceId,
        startTime,
        endTime,
        status = "Reserved",
        depositStatus = "Pending",
        depositAmount = 1
    }) {
        this.id = id;
        this.userId = userId;
        this.vehicleId = vehicleId;
        this.parkingSpaceId = parkingSpaceId;
        this.startTime = new Date(startTime);
        this.endTime = new Date(endTime);
        this.status = status;
        this.depositStatus = depositStatus;
        this.depositAmount = depositAmount;

        this.setState(status);
    }

    setState(status) {
        switch (status) {
            case "Reserved":
                this.state = new ReservedState();
                break;
            case "Checked In":
                this.state = new CheckedInState();
                break;
            case "Completed":
                this.state = new CompletedState();
                break;
            case "Cancelled":
                this.state = new CancelledState();
                break;
            case "No Show":
                this.state = new NoShowState();
                break;
            default:
                throw new Error("Invalid reservation state.");
        }
    }

    checkIn() {
        this.state.checkIn(this);
        this.setState(this.status);
        return this;
    }

    checkOut() {
        this.state.checkOut(this);
        this.setState(this.status);
        return this;
    }

    cancel() {
        this.state.cancel(this);
        this.setState(this.status);
        return this;
    }
}

module.exports = Reservation;
