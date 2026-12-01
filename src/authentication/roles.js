// One place to define permissions. Never trust a role supplied by the browser.
const ROLES = Object.freeze({
    STUDENT: "student",
    STAFF: "staff",
    SECURITY: "security",
    ADMIN: "admin"
});

const ROLE_PERMISSIONS = Object.freeze({
    [ROLES.STUDENT]: Object.freeze(["availability:view", "reservation:create", "reservation:view:own", "reservation:cancel:own"]),
    [ROLES.STAFF]: Object.freeze(["availability:view", "reservation:create", "reservation:view:own", "reservation:cancel:own"]),
    [ROLES.SECURITY]: Object.freeze(["availability:view", "reservation:view:all", "reservation:check-in", "reservation:check-out"]),
    [ROLES.ADMIN]: Object.freeze(["availability:view", "reservation:view:all", "reservation:cancel:any", "users:manage", "parking:manage", "hours:manage"])
});

function permissionsFor(role) {
    return ROLE_PERMISSIONS[role] || [];
}

function can(user, permission) {
    return Boolean(user && permissionsFor(user.role).includes(permission));
}

module.exports = { ROLES, ROLE_PERMISSIONS, permissionsFor, can };
