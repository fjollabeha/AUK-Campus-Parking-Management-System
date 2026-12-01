class User {
    constructor({ id, name, role }) {
        if (!id) {
            throw new Error("User ID is required.");
        }

        if (!name) {
            throw new Error("User name is required.");
        }

        if (!role) {
            throw new Error("User role is required.");
        }

        this.id = id;
        this.name = name;
        this.role = role;
    }
}

module.exports = User;