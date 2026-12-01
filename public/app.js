const el = id => document.getElementById(id);
let currentUser = null;
let permissions = [];

function notice(message) { el("message").textContent = message; }
function allowed(permission) { return permissions.includes(permission); }

async function api(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed.");
    return data;
}

function formatDate(value) { return new Date(value).toLocaleString(); }

function localDateTime(date) {
    const pad = number => String(number).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function addButton(container, label, action) {
    const button = document.createElement("button");
    button.textContent = label;
    button.className = "secondary";
    button.addEventListener("click", action);
    container.append(button);
}

async function loadReservations() {
    const { reservations } = await api("/api/reservations");
    const list = el("reservation-list");
    list.replaceChildren();
    if (!reservations.length) { list.textContent = "No reservations to display."; return; }
    for (const reservation of reservations) {
        const entry = document.createElement("div");
        entry.className = "entry";
        const details = document.createElement("div");
        details.textContent = `${reservation.parkingSpaceId} · ${reservation.userId} · ${reservation.status} · ${formatDate(reservation.startTime)} – ${formatDate(reservation.endTime)} · €1 ${reservation.depositStatus}`;
        entry.append(details);
        const change = async (action, endpoint) => {
            try { await api(endpoint, { method: "POST" }); notice(`${action} succeeded.`); await loadReservations(); }
            catch (error) { notice(error.message); }
        };
        if (reservation.status === "Reserved" && (allowed("reservation:cancel:any") || (allowed("reservation:cancel:own") && reservation.userId === currentUser.id))) {
            addButton(entry, "Cancel", () => change("Cancellation", `/api/reservations/${reservation.id}/cancel`));
        }
        if (reservation.status === "Reserved" && allowed("reservation:check-in")) {
            addButton(entry, "Confirm arrival", () => change("Check-in", `/api/security/reservations/${reservation.id}/check-in`));
        }
        if (reservation.status === "Checked In" && allowed("reservation:check-out")) {
            addButton(entry, "Confirm departure", () => change("Check-out", `/api/security/reservations/${reservation.id}/check-out`));
        }
        list.append(entry);
    }
}

async function loadUsers() {
    if (!allowed("users:manage")) return;
    const { users } = await api("/api/admin/users");
    const list = el("user-list");
    list.replaceChildren();
    for (const user of users) {
        const entry = document.createElement("div");
        entry.className = "entry";
        entry.textContent = `${user.id} · ${user.name} · ${user.role} `;
        if (user.id !== currentUser.id) addButton(entry, "Remove", async () => {
            try {
                await api(`/api/admin/users/${encodeURIComponent(user.id)}`, { method: "DELETE" });
                notice("User removed."); await loadUsers();
            } catch (error) { notice(error.message); }
        });
        list.append(entry);
    }
}

async function refreshSession() {
    try {
        const session = await api("/api/me");
        currentUser = session.user;
        permissions = session.permissions;
        el("login-panel").hidden = true;
        el("dashboard").hidden = false;
        el("identity").textContent = `${currentUser.name} (${currentUser.id}) — ${currentUser.role}`;
        el("permissions").textContent = `Allowed actions: ${permissions.join(", ")}`;
        el("create-panel").hidden = !allowed("reservation:create");
        el("admin-panel").hidden = !allowed("users:manage");
        await loadReservations();
        await loadUsers();
    } catch {
        currentUser = null;
        permissions = [];
        el("login-panel").hidden = false;
        el("dashboard").hidden = true;
    }
}

el("login-form").addEventListener("submit", async event => {
    event.preventDefault();
    try {
        await api("/api/login", { method: "POST", body: JSON.stringify({ id: el("login-id").value.trim(), password: el("login-password").value }) });
        el("login-password").value = "";
        notice(""); await refreshSession();
    } catch (error) { notice(error.message); }
});

el("logout-btn").addEventListener("click", async () => {
    await api("/api/logout", { method: "POST" });
    notice("Signed out."); await refreshSession();
});

el("reservation-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
        await api("/api/reservations", {
            method: "POST",
            body: JSON.stringify({
                parkingSpaceId: form.get("space"), vehicleId: form.get("vehicle"),
                startTime: new Date(form.get("start")).toISOString(),
                endTime: new Date(form.get("end")).toISOString()
            })
        });
        notice("Reservation created successfully."); await loadReservations();
    } catch (error) { notice(error.message); }
});

el("user-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
        await api("/api/admin/users", { method: "POST", body: JSON.stringify(Object.fromEntries(form.entries())) });
        event.currentTarget.reset();
        notice("Account created."); await loadUsers();
    } catch (error) { notice(error.message); }
});

el("refresh-btn").addEventListener("click", async () => {
    try { await loadReservations(); notice("Reservations refreshed."); }
    catch (error) { notice(error.message); }
});

const suggestedStart = new Date(Date.now() + 60 * 60 * 1000);
el("reservation-form").elements.namedItem("start").value = localDateTime(suggestedStart);
el("reservation-form").elements.namedItem("end").value = localDateTime(new Date(suggestedStart.getTime() + 60 * 60 * 1000));
refreshSession();
