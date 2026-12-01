const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { can, permissionsFor } = require("../authentication/roles");

const PUBLIC_DIR = path.join(__dirname, "..", "..", "public");
const STATIC_FILES = {
    "/": ["index.html", "text/html; charset=utf-8"],
    "/app.js": ["app.js", "application/javascript; charset=utf-8"],
    "/styles.css": ["styles.css", "text/css; charset=utf-8"]
};

class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

function reply(res, status, data, extraHeaders = {}) {
    res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        ...extraHeaders
    });
    res.end(JSON.stringify(data));
}

async function readJson(req) {
    if (!req.headers["content-type"]?.startsWith("application/json")) {
        throw new HttpError(415, "Send JSON with Content-Type: application/json.");
    }
    let body = "";
    for await (const chunk of req) {
        body += chunk.toString();
        if (Buffer.byteLength(body) > 32_768) throw new HttpError(413, "Request too large.");
    }
    try {
        const parsed = JSON.parse(body);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            throw new Error("Expected an object");
        }
        return parsed;
    } catch {
        throw new HttpError(400, "Invalid JSON object.");
    }
}

function sessionToken(req) {
    const match = (req.headers.cookie || "").match(/(?:^|;\s*)auk_session=([a-f0-9]{64})(?:;|$)/);
    return match ? match[1] : null;
}

function cookie(token, clear = false) {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return `auk_session=${token || ""}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${clear ? 0 : 28800}${secure}`;
}

function need(user, permission) {
    if (!user) throw new HttpError(401, "Please log in first.");
    if (!can(user, permission)) throw new HttpError(403, "Your role cannot perform this action.");
}

function domainAction(action) {
    try { return action(); }
    catch (error) { throw new HttpError(/not found/i.test(error.message) ? 404 : 400, error.message); }
}

function createApp({ authService, reservationService }) {
    if (!authService || !reservationService) throw new Error("Services must be provided.");
    const repository = reservationService.reservationRepository;

    return http.createServer(async (req, res) => {
        try {
            const pathname = new URL(req.url, "http://localhost").pathname;
            if (req.method === "GET" && STATIC_FILES[pathname]) {
                const [filename, contentType] = STATIC_FILES[pathname];
                res.writeHead(200, {
                    "Content-Type": contentType,
                    "Cache-Control": "no-store",
                    "X-Content-Type-Options": "nosniff",
                    "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
                });
                res.end(fs.readFileSync(path.join(PUBLIC_DIR, filename)));
                return;
            }

            if (req.method === "GET" && pathname === "/api/health") {
                return reply(res, 200, { status: "ok", project: "AUK Campus Parking" });
            }

            // A browser from a different site must not trigger a state change using cookies.
            if (["POST", "DELETE", "PUT", "PATCH"].includes(req.method) && req.headers.origin) {
                const origin = new URL(req.headers.origin);
                if (origin.host !== req.headers.host || !["http:", "https:"].includes(origin.protocol)) {
                    throw new HttpError(403, "Cross-site requests are not allowed.");
                }
            }

            if (req.method === "POST" && pathname === "/api/login") {
                const { id, password } = await readJson(req);
                const token = authService.login(id, password);
                if (!token) throw new HttpError(401, "Invalid ID or password.");
                authService.logout(sessionToken(req));
                return reply(res, 200, { user: authService.getSessionUser(token) }, { "Set-Cookie": cookie(token) });
            }

            const token = sessionToken(req);
            const user = authService.getSessionUser(token);

            if (req.method === "POST" && pathname === "/api/logout") {
                authService.logout(token);
                return reply(res, 200, { message: "Signed out." }, { "Set-Cookie": cookie(null, true) });
            }

            if (req.method === "GET" && pathname === "/api/me") {
                if (!user) throw new HttpError(401, "Please log in first.");
                return reply(res, 200, { user, permissions: permissionsFor(user.role) });
            }

            if (req.method === "GET" && pathname === "/api/reservations") {
                if (!user) throw new HttpError(401, "Please log in first.");
                const all = repository.findAll();
                const records = can(user, "reservation:view:all")
                    ? all
                    : can(user, "reservation:view:own")
                        ? all.filter(record => record.userId === user.id)
                        : [];
                return reply(res, 200, { reservations: records });
            }

            if (req.method === "POST" && pathname === "/api/reservations") {
                need(user, "reservation:create");
                const data = await readJson(req);
                if (data.userId && data.userId !== user.id) {
                    throw new HttpError(403, "You cannot reserve for another user.");
                }
                if (!["parkingSpaceId", "vehicleId", "startTime", "endTime"].every(key => typeof data[key] === "string" && data[key].trim())) {
                    throw new HttpError(400, "Space, vehicle, start and end times are required.");
                }
                const reservation = domainAction(() => reservationService.createReservation({
                    id: randomUUID(), userId: user.id,
                    vehicleId: data.vehicleId, parkingSpaceId: data.parkingSpaceId,
                    startTime: data.startTime, endTime: data.endTime
                }));
                return reply(res, 201, { reservation });
            }

            const cancelMatch = pathname.match(/^\/api\/reservations\/([^/]+)\/cancel$/);
            if (req.method === "POST" && cancelMatch) {
                if (!user) throw new HttpError(401, "Please log in first.");
                const record = repository.findById(cancelMatch[1]);
                if (!record) throw new HttpError(404, "Reservation not found.");
                if (!can(user, "reservation:cancel:any") && !(can(user, "reservation:cancel:own") && record.userId === user.id)) {
                    throw new HttpError(403, "You cannot cancel this reservation.");
                }
                return reply(res, 200, { reservation: domainAction(() => reservationService.cancelReservation(record.id)) });
            }

            const securityMatch = pathname.match(/^\/api\/security\/reservations\/([^/]+)\/(check-in|check-out)$/);
            if (req.method === "POST" && securityMatch) {
                const action = securityMatch[2];
                need(user, action === "check-in" ? "reservation:check-in" : "reservation:check-out");
                const result = domainAction(() => action === "check-in"
                    ? reservationService.checkInReservation(securityMatch[1])
                    : reservationService.checkOutReservation(securityMatch[1]));
                return reply(res, 200, { reservation: result });
            }

            if (req.method === "GET" && pathname === "/api/admin/users") {
                need(user, "users:manage");
                return reply(res, 200, { users: authService.listUsers() });
            }

            if (req.method === "POST" && pathname === "/api/admin/users") {
                need(user, "users:manage");
                const data = await readJson(req);
                const newUser = domainAction(() => authService.addUser(data));
                return reply(res, 201, { user: newUser });
            }

            const deleteUser = pathname.match(/^\/api\/admin\/users\/([^/]+)$/);
            if (req.method === "DELETE" && deleteUser) {
                need(user, "users:manage");
                const id = decodeURIComponent(deleteUser[1]);
                if (id === user.id) throw new HttpError(400, "Do not delete your own administrator account.");
                if (!authService.removeUser(id)) throw new HttpError(404, "User not found.");
                return reply(res, 200, { message: "User removed." });
            }

            throw new HttpError(404, "Route not found.");
        } catch (error) {
            // Existing domain services use plain Errors for validation failures.
            const status = error instanceof HttpError ? error.status : 500;
            reply(res, status, { error: status === 500 ? "Server error." : error.message });
        }
    });
}

module.exports = createApp;
