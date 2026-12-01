const { test } = require("node:test");
const assert = require("node:assert/strict");
const ParkingSpaceRepository = require("../../src/repositories/ParkingSpaceRepository");
const ReservationRepository = require("../../src/repositories/ReservationRepository");
const ReservationService = require("../../src/services/ReservationService");
const AdminParkingService = require("../../src/services/AdminParkingService");
const SecurityService = require("../../src/services/SecurityService");
const DepositService = require("../../src/services/DepositService");
const { RefundDepositPolicy, RetainDepositPolicy } = require("../../src/strategies/DepositPolicy");

const admin = { role: "Administrator" };
const guard = { role: "SecurityPersonnel" };
const student = { role: "Student" };

function setup() {
    const reservations = new ReservationRepository();
    const spaces = new ParkingSpaceRepository([{ id: "A01" }, { id: "A02" }]);
    const reservationService = new ReservationService(reservations);
    const administration = new AdminParkingService(spaces, reservations);
    const security = new SecurityService(reservationService, reservations);
    const deposit = new DepositService(reservations);
    return { reservations, spaces, reservationService, administration, security, deposit };
}

function booking(service, id = "R1") {
    const startTime = new Date(Date.now() + 60 * 60 * 1000);
    return service.createReservation({
        id, userId: "U1", vehicleId: "V1", parkingSpaceId: "A01",
        startTime, endTime: new Date(startTime.getTime() + 60 * 60 * 1000)
    });
}

test("only administrators can disable or enable a space", () => {
    const { administration, spaces } = setup();
    assert.throws(() => administration.setAvailability(student, "A01", false), /Administrator/);
    assert.equal(administration.setAvailability(admin, "A01", false).status, "Unavailable");
    assert.equal(administration.setAvailability(admin, "A01", true).status, "Available");
    assert.equal(spaces.findById("A01").status, "Available");
    assert.throws(() => administration.setAvailability(admin, "missing", false), /not found/);
});

test("an administrator cannot disable a space with an active booking", () => {
    const { administration, reservationService } = setup();
    booking(reservationService);
    assert.throws(() => administration.setAvailability(admin, "A01", false), /active reservation/);
});

test("security check-in verifies role and vehicle and uses reservation State", () => {
    const { reservationService, security } = setup();
    booking(reservationService);
    assert.throws(() => security.checkIn(student, "R1", "V1"), /Security personnel/);
    assert.throws(() => security.checkIn(guard, "R1", "WRONG"), /Vehicle does not match/);
    assert.equal(security.checkIn(guard, "R1", "V1").status, "Checked In");
    assert.throws(() => security.checkIn(guard, "R1", "V1"), /Only reserved/);
});

test("successful checkout completes booking and refunds its held deposit once", () => {
    const { reservationService, security } = setup();
    booking(reservationService);
    security.checkIn(guard, "R1", "V1");
    const result = security.checkOut(guard, "R1", "V1");
    assert.equal(result.status, "Completed");
    assert.equal(result.depositStatus, "Refunded");
    assert.throws(() => security.checkOut(guard, "R1", "V1"), /Only checked-in/);
});

test("deposit strategies settle a held deposit only once", () => {
    const { reservationService, deposit } = setup();
    booking(reservationService);
    assert.equal(deposit.settle("R1", new RetainDepositPolicy()).depositStatus, "Retained");
    assert.throws(() => deposit.settle("R1", new RefundDepositPolicy()), /Only held/);
});

test("a security no-show requires the expired grace period and retains deposit", () => {
    const { reservationService, reservations, security } = setup();
    booking(reservationService);
    assert.throws(() => security.markNoShow(guard, "R1"), /grace period/);
    reservations.findById("R1").startTime = new Date(Date.now() - 11 * 60 * 1000);
    const noShow = security.markNoShow(guard, "R1");
    assert.equal(noShow.status, "No Show");
    assert.equal(noShow.depositStatus, "Retained");
    assert.throws(() => security.markNoShow(guard, "R1"), /Only reserved/);
});
