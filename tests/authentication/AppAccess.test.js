const { test } = require("node:test");
const assert = require("node:assert/strict");
const AuthService = require("../../src/authentication/AuthService");
const ReservationRepository = require("../../src/repositories/ReservationRepository");
const ReservationService = require("../../src/services/ReservationService");
const createApp = require("../../src/application/app");

async function withApp(run) {
    const auth = new AuthService();
    for (const [id, role] of [["S123", "student"], ["T123", "staff"], ["SEC123", "security"], ["ADM123", "admin"]]) {
        auth.addUser({ id, name: id, role, password: "goodPassword1" });
    }
    const repository = new ReservationRepository();
    const service = new ReservationService(repository);
    const server = createApp({ authService: auth, reservationService: service });
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    const base = `http://127.0.0.1:${server.address().port}`;

    async function request(url, { cookie, method = "GET", body, origin } = {}) {
        const result = await fetch(base + url, {
            method,
            headers: {
                ...(cookie ? { Cookie: cookie } : {}),
                ...(body ? { "Content-Type": "application/json" } : {}),
                ...(origin ? { Origin: origin } : {})
            },
            ...(body ? { body: JSON.stringify(body) } : {})
        });
        return { status: result.status, body: await result.json(), cookie: result.headers.get("set-cookie")?.split(";")[0] };
    }
    const login = async id => {
        const response = await request("/api/login", { method: "POST", body: { id, password: "goodPassword1" } });
        assert.equal(response.status, 200);
        return response.cookie;
    };

    try { await run({ request, login, repository, base }); }
    finally { await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve())); }
}

test("unauthenticated users cannot view reservations or administrators' accounts", async () => {
    await withApp(async ({ request }) => {
        assert.equal((await request("/api/reservations")).status, 401);
        assert.equal((await request("/api/admin/users")).status, 401);
        assert.equal((await request("/api/health")).status, 200);
    });
});

test("a student cannot escalate roles or see someone else's reservation", async () => {
    await withApp(async ({ request, login }) => {
        const student = await login("S123");
        const staff = await login("T123");
        const start = new Date(Date.now() + 60 * 60 * 1000);
        const end = new Date(start.getTime() + 60 * 60 * 1000);
        const data = { parkingSpaceId: "A01", vehicleId: "V01", startTime: start.toISOString(), endTime: end.toISOString() };
        const forged = await request("/api/reservations", { cookie: student, method: "POST", body: { ...data, userId: "ADM123", role: "admin" } });
        assert.equal(forged.status, 403);

        const booked = await request("/api/reservations", { cookie: student, method: "POST", body: data });
        assert.equal(booked.status, 201);
        assert.equal(booked.body.reservation.userId, "S123");

        const own = await request("/api/reservations", { cookie: student });
        const others = await request("/api/reservations", { cookie: staff });
        assert.equal(own.body.reservations.length, 1);
        assert.equal(others.body.reservations.length, 0);
        assert.equal((await request(`/api/reservations/${booked.body.reservation.id}/cancel`, { cookie: staff, method: "POST" })).status, 403);
        assert.equal((await request("/api/admin/users", { cookie: student })).status, 403);
        assert.equal((await request(`/api/security/reservations/${booked.body.reservation.id}/check-in`, { cookie: student, method: "POST" })).status, 403);
    });
});

test("security can confirm arrival/departure but cannot manage users", async () => {
    await withApp(async ({ request, login }) => {
        const student = await login("S123");
        const security = await login("SEC123");
        const start = new Date(Date.now() + 60 * 60 * 1000);
        const booked = await request("/api/reservations", {
            cookie: student, method: "POST",
            body: { parkingSpaceId: "A01", vehicleId: "V01", startTime: start.toISOString(), endTime: new Date(start.getTime() + 60 * 60 * 1000).toISOString() }
        });
        const id = booked.body.reservation.id;
        assert.equal((await request("/api/admin/users", { cookie: security })).status, 403);
        assert.equal((await request(`/api/security/reservations/${id}/check-in`, { cookie: security, method: "POST" })).body.reservation.status, "Checked In");
        assert.equal((await request(`/api/security/reservations/${id}/check-out`, { cookie: security, method: "POST" })).body.reservation.status, "Completed");
    });
});

test("only an admin can add and remove users", async () => {
    await withApp(async ({ request, login }) => {
        const student = await login("S123");
        const admin = await login("ADM123");
        const data = { id: "S999", name: "New Student", role: "student", password: "goodPassword2" };
        assert.equal((await request("/api/admin/users", { cookie: student, method: "POST", body: data })).status, 403);
        assert.equal((await request("/api/admin/users", { cookie: admin, method: "POST", body: data })).status, 201);
        assert.equal((await request("/api/admin/users", { cookie: admin })).body.users.length, 5);
        assert.equal((await request("/api/admin/users/S999", { cookie: admin, method: "DELETE" })).status, 200);
        assert.equal((await request("/api/admin/users/ADM123", { cookie: admin, method: "DELETE" })).status, 400);
    });
});

test("cross-site mutation and invalid login are rejected", async () => {
    await withApp(async ({ request, login }) => {
        assert.equal((await request("/api/login", { method: "POST", body: { id: "S123", password: "wrongPass" } })).status, 401);
        const student = await login("S123");
        assert.equal((await request("/api/logout", { cookie: student, method: "POST", origin: "https://evil.example" })).status, 403);
        assert.equal((await request("/api/logout", { cookie: student, method: "POST" })).status, 200);
        assert.equal((await request("/api/me", { cookie: student })).status, 401);
    });
});
