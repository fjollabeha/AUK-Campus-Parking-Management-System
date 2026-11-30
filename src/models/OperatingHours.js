
class OperatingHours {
    constructor({ openingTime, closingTime }) {
        this.openingTime = openingTime;
        this.closingTime = closingTime;
    }

    isWithinOperatingHours(startTime, endTime) {
        const start = new Date(startTime);
        const end = new Date(endTime);

        const [openHour, openMinute] = this.openingTime.split(":").map(Number);
        const [closeHour, closeMinute] = this.closingTime.split(":").map(Number);

        const opening = new Date(start);
        opening.setHours(openHour, openMinute, 0, 0);

        const closing = new Date(start);
        closing.setHours(closeHour, closeMinute, 0, 0);

        return start >= opening && end <= closing;
    }
}

module.exports = OperatingHours;
