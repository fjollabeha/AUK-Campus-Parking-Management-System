
class ParkingSpaceRepository {
    constructor(spaces = []) {
        this.spaces = new Map();
        spaces.forEach(space => this.save(space));
    }

    save(space) {
        if (!space || !space.id) {
            throw new Error("Parking space ID is required.");
        }

        if (this.spaces.has(space.id)) {
            throw new Error("Parking space already exists.");
        }

        const stored = {
            id: space.id,
            status: space.status || "Available"
        };

        this.spaces.set(stored.id, stored);
        return { ...stored };
    }

    findById(id) {
        const space = this.spaces.get(id);
        return space ? { ...space } : null;
    }

    findAll() {
        return [...this.spaces.values()].map(
            space => ({ ...space })
        );
    }

    updateStatus(id, status) {
        const space = this.spaces.get(id);

        if (!space) {
            throw new Error("Parking space not found.");
        }

        space.status = status;
        return { ...space };
    }
}

module.exports = ParkingSpaceRepository;
