
class ParkingSpace {
    constructor({ id, status = "Available" }) {
        if (!id) {
            throw new Error("Parking space ID is required.");
        }

        this.id = id;
        this.status = status;
    }

    updateStatus(status) {
        this.status = status;
        return this;
    }

    isAvailable() {
        return this.status === "Available";
    }
}

module.exports = ParkingSpace;
