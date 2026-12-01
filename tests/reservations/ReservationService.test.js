
const { test } = require("node:test");
const assert = require("node:assert");

const Reservation = require("../../src/domain/Reservation");
const ReservationRepository = require("../../src/repositories/ReservationRepository");
const ReservationService = require("../../src/services/ReservationService");
const OperatingHours = require("../../src/domain/OperatingHours");

test("A valid reservation should be created successfully", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    const reservation = service.createReservation({
        id: "R001",
        userId: "U001",
        vehicleId: "V001",
        parkingSpaceId: "A01",
        startTime,
        endTime
    });

    assert.strictEqual(reservation.id, "R001");
    assert.strictEqual(reservation.status, "Reserved");
    assert.strictEqual(reservation.depositAmount, 1);
    assert.strictEqual(reservation.depositStatus, "Held");
});

test("A reservation longer than 6 hours should be rejected", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 7 * 60 * 60 * 1000);

    assert.throws(() => {
        service.createReservation({
            id: "R002",
            userId: "U002",
            vehicleId: "V002",
            parkingSpaceId: "A02",
            startTime,
            endTime
        });
    }, /cannot exceed 6 hours/i);
});

test("A user should not be able to create overlapping reservations for the same space", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    service.createReservation({
        id: "R003",
        userId: "U003",
        vehicleId: "V003",
        parkingSpaceId: "A03",
        startTime,
        endTime
    });

    assert.throws(() => {
        service.createReservation({
            id: "R004",
            userId: "U004",
            vehicleId: "V004",
            parkingSpaceId: "A03",
            startTime: new Date(startTime.getTime() + 30 * 60 * 1000),
            endTime: new Date(endTime.getTime() + 30 * 60 * 1000)
        });
    }, /already reserved/i);
});

test("Early cancellation should refund the simulated deposit", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    service.createReservation({
        id: "R005",
        userId: "U005",
        vehicleId: "V005",
        parkingSpaceId: "A04",
        startTime,
        endTime
    });

    const cancelled = service.cancelReservation("R005");

    assert.strictEqual(cancelled.status, "Cancelled");
    assert.strictEqual(cancelled.depositStatus, "Refunded");
});

test("Late cancellation should retain the simulated deposit", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    // Create a valid reservation in the future
    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    service.createReservation({
        id: "R006",
        userId: "U006",
        vehicleId: "V006",
        parkingSpaceId: "A05",
        startTime,
        endTime
    });

    // Simulate that the reservation has now started
    const reservation = repository.findById("R006");
    reservation.startTime = new Date(Date.now() - 30 * 60 * 1000);

    // Cancel after the scheduled start time
    const cancelled = service.cancelReservation("R006");

    assert.strictEqual(cancelled.status, "Cancelled");
    assert.strictEqual(cancelled.depositStatus, "Retained");
});

test("A reservation more than 24 hours ahead should be rejected", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const startTime = new Date(Date.now() + 25 * 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    assert.throws(() => {
        service.createReservation({
            id: "R009",
            userId: "U009",
            vehicleId: "V009",
            parkingSpaceId: "A08",
            startTime,
            endTime
        });
    }, /24 hours in advance/i);
});

test("A user should not have more than one open reservation", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    service.createReservation({
        id: "R007",
        userId: "U007",
        vehicleId: "V007",
        parkingSpaceId: "A06",
        startTime,
        endTime
    });

    assert.throws(() => {
        service.createReservation({
            id: "R008",
            userId: "U007",
            vehicleId: "V007",
            parkingSpaceId: "A07",
            startTime,
            endTime
        });
    }, /already has an open reservation/i);

});


test("A reservation outside operating hours should be rejected", () => {
    const repository = new ReservationRepository();

    // Example campus parking hours: 08:00–20:00
    const operatingHours = new OperatingHours({
        openingTime: "08:00",
        closingTime: "20:00"
    });

    const service = new ReservationService(
        repository,
        operatingHours
    );

    // Try to reserve from 07:00 to 09:00
    const startTime = new Date();
    startTime.setDate(startTime.getDate() + 1);
    startTime.setHours(7, 0, 0, 0);

    const endTime = new Date(startTime);
    endTime.setHours(9, 0, 0, 0);

    assert.throws(() => {
        service.createReservation({
            id: "R010",
            userId: "U010",
            vehicleId: "V010",
            parkingSpaceId: "A09",
            startTime,
            endTime
        });
    }, /operating hours/i);
    

});
test("Cancelling a reservation that does not exist should be rejected", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    assert.throws(() => {
        service.cancelReservation("R999");
    }, /Reservation not found/i);
});

test("A reservation should not be cancelled twice", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    service.createReservation({
        id: "R011",
        userId: "U011",
        vehicleId: "V011",
        parkingSpaceId: "A10",
        startTime,
        endTime
    });

    service.cancelReservation("R011");

    assert.throws(() => {
        service.cancelReservation("R011");
    }, /Only reservations that have not been checked in can be cancelled/i);
});


test("A reserved booking should be checked in successfully", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    service.createReservation({
        id: "R012",
        userId: "U012",
        vehicleId: "V012",
        parkingSpaceId: "A11",
        startTime,
        endTime
    });

    const checkedIn = service.checkInReservation("R012");

    assert.strictEqual(checkedIn.status, "Checked In");
    assert.strictEqual(checkedIn.state.name, "Checked In");
});


test("A cancelled reservation should not be checked in", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    service.createReservation({
        id: "R013",
        userId: "U013",
        vehicleId: "V013",
        parkingSpaceId: "A12",
        startTime,
        endTime
    });

    service.cancelReservation("R013");

    assert.throws(() => {
        service.checkInReservation("R013");
    }, /Only reserved bookings can be checked in/i);
});


test("A checked-in reservation should be checked out successfully", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

    service.createReservation({
        id: "R014",
        userId: "U014",
        vehicleId: "V014",
        parkingSpaceId: "A13",
        startTime,
        endTime
    });

    service.checkInReservation("R014");

    const completed = service.checkOutReservation("R014");

    assert.strictEqual(completed.status, "Completed");
    assert.strictEqual(completed.state.name, "Completed");
});

test("reservation becomes No Show after the 10-minute grace period", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const reservation = repository.save(
        new Reservation({
            id: 14,
            userId: 14,
            vehicleId: 14,
            parkingSpaceId: 14,
            startTime: new Date(Date.now() - 11 * 60 * 1000),
            endTime: new Date(Date.now() + 60 * 60 * 1000)
        })
    );

    const result = service.markNoShow(reservation.id);

    assert.strictEqual(result.status, "No Show");
    assert.strictEqual(result.depositStatus, "Retained");
});

test("reservation cannot become No Show before the grace period ends", () => {
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);

    const reservation = repository.save(
        new Reservation({
            id: 15,
            userId: 15,
            vehicleId: 15,
            parkingSpaceId: 15,
            startTime: new Date(Date.now() + 5 * 60 * 1000),
            endTime: new Date(Date.now() + 60 * 60 * 1000)
        })
    );

    assert.throws(
        () => service.markNoShow(reservation.id),
        /grace period has not passed/
    );
});
