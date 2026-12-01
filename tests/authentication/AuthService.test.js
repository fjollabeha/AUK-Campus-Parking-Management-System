const { test } = require("node:test");
const assert = require("node:assert/strict");
const AuthService = require("../../src/authentication/AuthService");
const { ROLES, can } = require("../../src/authentication/roles");

test("all four roles have the agreed permissions", () => {
    assert.equal(can({ role: ROLES.STUDENT }, "reservation:create"), true);
    assert.equal(can({ role: ROLES.STAFF }, "reservation:create"), true);
    assert.equal(can({ role: ROLES.STUDENT }, "users:manage"), false);
    assert.equal(can({ role: ROLES.SECURITY }, "reservation:check-in"), true);
    assert.equal(can({ role: ROLES.SECURITY }, "reservation:create"), false);
    assert.equal(can({ role: ROLES.ADMIN }, "users:manage"), true);
    assert.equal(can({ role: ROLES.ADMIN }, "reservation:check-out"), false);
    assert.equal(can(null, "users:manage"), false);
});

test("log in with correct ID/password, never return a password hash", () => {
    const auth = new AuthService();
    auth.addUser({ id: "S123", name: "Student", role: "student", password: "goodPassword1" });
    assert.equal(auth.login("S123", "wrongPassword"), null);
    assert.equal(auth.login("unknown", "goodPassword1"), null);
    const token = auth.login("S123", "goodPassword1");
    assert.equal(typeof token, "string");
    assert.equal(auth.getSessionUser(token).id, "S123");
    assert.deepEqual(Object.keys(auth.getSessionUser(token)).sort(), ["id", "name", "role"]);
    auth.logout(token);
    assert.equal(auth.getSessionUser(token), null);
});

test("invalid roles, weak passwords and duplicates are rejected", () => {
    const auth = new AuthService();
    assert.throws(() => auth.addUser({ id: "S123", name: "A", role: "owner", password: "goodPassword1" }), /role/i);
    assert.throws(() => auth.addUser({ id: "S123", name: "A", role: "student", password: "123" }), /password/i);
    auth.addUser({ id: "S123", name: "A", role: "student", password: "goodPassword1" });
    assert.throws(() => auth.addUser({ id: "S123", name: "B", role: "staff", password: "goodPassword1" }), /exists/i);
});

test("removing a user invalidates their active sessions", () => {
    const auth = new AuthService();
    auth.addUser({ id: "S123", name: "Student", role: "student", password: "goodPassword1" });
    const token = auth.login("S123", "goodPassword1");
    assert.equal(auth.removeUser("S123"), true);
    assert.equal(auth.getSessionUser(token), null);
});
