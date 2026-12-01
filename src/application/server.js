const AuthService = require("../authentication/AuthService");
const ReservationRepository = require("../repositories/ReservationRepository");
const ReservationService = require("../services/ReservationService");
const createApp = require("./app");

const authService = new AuthService();

if (process.env.NODE_ENV === "production") {
    if (!process.env.ADMIN_ID || !process.env.ADMIN_PASSWORD) {
        throw new Error("Set ADMIN_ID and ADMIN_PASSWORD to bootstrap the administrator account.");
    }
    authService.addUser({
        id: process.env.ADMIN_ID, name: "Administrator", role: "admin", password: process.env.ADMIN_PASSWORD
    });
} else {
    // Demo accounts for classroom use only; never deploy these default credentials.
    for (const account of [
        { id: "S1001", name: "Demo Student", role: "student" },
        { id: "STAFF1001", name: "Demo Staff", role: "staff" },
        { id: "SEC1001", name: "Demo Security", role: "security" },
        { id: "ADM1001", name: "Demo Administrator", role: "admin" }
    ]) authService.addUser({ ...account, password: "DemoPass123!" });
    console.log("DEMO ONLY: S1001 / STAFF1001 / SEC1001 / ADM1001, password DemoPass123!");
}

const repository = new ReservationRepository();
// Member 4 will connect the administrator-configurable OperatingHours and parking-space service.
const reservationService = new ReservationService(repository);
const app = createApp({ authService, reservationService });
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`AUK Parking running at http://localhost:${port}`));
