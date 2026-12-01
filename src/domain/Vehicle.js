class Vehicle {
    constructor({
        vehicleId,
        userId,
        licensePlate,
        make,
        model,
        color,
        approved = false
    }) {
        if (!vehicleId) {
            throw new Error("Vehicle ID is required.");
        }

        this.vehicleId = vehicleId;
        this.userId = userId;
        this.licensePlate = licensePlate;
        this.make = make;
        this.model = model;
        this.color = color;
        this.approved = approved;
    }

    requestApproval() {
        this.approved = false;
        return this;
    }

    approve() {
        this.approved = true;
        return this;
    }
}

module.exports = Vehicle;
