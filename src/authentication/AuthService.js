const { randomBytes, scryptSync, timingSafeEqual } = require("node:crypto");
const { ROLE_PERMISSIONS } = require("./roles");

// In-memory authentication for the course prototype. No real AUK SSO integration.
class AuthService {
    constructor() {
        this.users = new Map();
        this.sessions = new Map();
    }

    addUser({ id, name, role, password }) {
        if (typeof id !== "string" || !/^[A-Za-z0-9_-]{3,40}$/.test(id)) {
            throw new Error("User ID must contain 3-40 letters, digits, - or _.");
        }
        if (typeof name !== "string" || !name.trim()) {
            throw new Error("Name is required.");
        }
        if (!Object.hasOwn(ROLE_PERMISSIONS, role)) {
            throw new Error("Unknown user role.");
        }
        if (typeof password !== "string" || password.length < 10 || password.length > 256) {
            throw new Error("Password must contain 10-256 characters.");
        }
        if (this.users.has(id)) {
            throw new Error("User ID already exists.");
        }

        const salt = randomBytes(16);
        const hash = scryptSync(password, salt, 64);
        this.users.set(id, {
            id, name: name.trim(), role,
            salt: salt.toString("hex"), hash: hash.toString("hex")
        });
        return this.getUser(id);
    }

    getUser(id) {
        const user = this.users.get(id);
        return user ? { id: user.id, name: user.name, role: user.role } : null;
    }

    listUsers() {
        return [...this.users.keys()].map(id => this.getUser(id));
    }

    removeUser(id) {
        if (!this.users.delete(id)) return false;
        for (const [token, session] of this.sessions) {
            if (session.userId === id) this.sessions.delete(token);
        }
        return true;
    }

    login(id, password) {
        const user = typeof id === "string" ? this.users.get(id) : null;
        if (!user || typeof password !== "string" || password.length > 256) return null;
        const proposed = scryptSync(password, Buffer.from(user.salt, "hex"), 64);
        if (!timingSafeEqual(proposed, Buffer.from(user.hash, "hex"))) return null;

        const token = randomBytes(32).toString("hex");
        this.sessions.set(token, { userId: id, expiresAt: Date.now() + 8 * 60 * 60 * 1000 });
        return token;
    }

    getSessionUser(token) {
        const session = this.sessions.get(token);
        if (!session) return null;
        if (Date.now() >= session.expiresAt) {
            this.sessions.delete(token);
            return null;
        }
        return this.getUser(session.userId);
    }

    logout(token) {
        this.sessions.delete(token);
    }
}

module.exports = AuthService;
