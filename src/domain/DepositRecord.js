class DepositRecord {
    constructor({
        id,
        reservationId,
        amount = 1,
        status = "Pending"
    }) {
        if (!id) {
            throw new Error("Deposit ID is required.");
        }

        this.id = id;
        this.reservationId = reservationId;
        this.amount = amount;
        this.status = status;
        this.updatedAt = new Date();
    }

    refund() {
        this.status = "Refunded";
        this.updatedAt = new Date();
        return this;
    }

    retain() {
        this.status = "Retained";
        this.updatedAt = new Date();
        return this;
    }
}

module.exports = DepositRecord;