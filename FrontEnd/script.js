
// Spring Boot API URL
const API_URL = "http://localhost:8080/api/salon-services";

const $ = id => document.getElementById(id);

let services = [];
let alertTimer;

document.addEventListener("DOMContentLoaded", loadServices);


// API CONNECTION STATUS
function setConnection(online) {

    $("statusDot").className =
        online ? "status-dot online" : "status-dot offline";

    $("statusText").textContent =
        online ? "API connected" : "API unavailable";
}


// DISPLAY ALERT MESSAGES
function showAlert(message, type = "success") {

    $("alertBox").textContent = message;
    $("alertBox").className = `alert ${type}`;

    clearTimeout(alertTimer);

    alertTimer = setTimeout(() => {
        $("alertBox").classList.add("hidden");
    }, 4500);
}


// READ API RESPONSE
async function readResponse(response) {

    const text = await response.text();

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}


// ERROR MESSAGE
function getErrorMessage(data, response) {

    if (typeof data === "string" && data.trim()) {
        return data;
    }

    if (data && typeof data === "object") {
        return data.message ||
            data.error ||
            data.detail ||
            `Request failed (${response.status})`;
    }

    return `Request failed (${response.status})`;
}


// PREVENT HTML INJECTION
function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[ch]);
}


// FORMAT PRICE
function rupees(value) {

    const n = Number(value);

    return Number.isFinite(n)
        ? new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(n)
        : "₹0";
}



// ==================================================
// GET - DISPLAY ALL SALON SERVICES
// ==================================================

async function loadServices() {

    $("serviceTableBody").innerHTML =
        '<tr><td colspan="8" class="empty">Loading salon services…</td></tr>';

    try {

        const response = await fetch(API_URL, {
            headers: {
                Accept: "application/json"
            }
        });

        const data = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(data, response));
        }

        if (!Array.isArray(data)) {
            throw new Error("GET API response should be a JSON array.");
        }

        services = data;

        setConnection(true);

        renderAll();

    } catch (error) {

        services = [];

        setConnection(false);

        updateStats();

        $("serviceTableBody").innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    Unable to load services.
                    <br><br>
                    ${escapeHTML(error.message)}
                    <br><br>
                    Check that Spring Boot is running at
                    ${escapeHTML(API_URL)}.
                </td>
            </tr>
        `;

        $("recordCount").textContent = "Showing 0 services";

        showAlert(error.message, "error");
    }
}



// RENDER ALL DATA
function renderAll() {

    updateStats();

    updateCategoryFilter();

    renderTable();
}



// UPDATE DASHBOARD STATISTICS
function updateStats() {

    const available = services.filter(s =>
        s.isAvailable === true || s.isAvailable === "true"
    ).length;

    const unavailable = services.length - available;

    const totalPrice = services.reduce(
        (sum, s) => sum + (Number(s.servicePrice) || 0),
        0
    );

    $("totalServices").textContent = services.length;

    $("availableServices").textContent = available;

    $("unavailableServices").textContent = unavailable;

    $("averagePrice").textContent =
        services.length
            ? rupees(totalPrice / services.length)
            : "₹0";
}



// CATEGORY FILTER
function updateCategoryFilter() {

    const select = $("categoryFilter");

    const previous = select.value;

    const categories = [
        ...new Set(
            services
                .map(s => String(s.serviceCategory || "").trim())
                .filter(Boolean)
        )
    ].sort((a, b) => a.localeCompare(b));

    select.innerHTML =
        '<option value="">All categories</option>' +
        categories.map(c =>
            `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`
        ).join("");

    if (categories.includes(previous)) {
        select.value = previous;
    }
}



// DISPLAY SERVICES IN TABLE
function renderTable() {

    const query = $("searchInput").value.trim().toLowerCase();

    const category = $("categoryFilter").value;

    const availability = $("availabilityFilter").value;

    const sort = $("sortFilter").value;


    const rows = services.filter(s => {

        const searchable = [
            s.serviceName,
            s.serviceCategory,
            s.specialistName,
            s.genderCategory
        ].join(" ").toLowerCase();

        const available =
            s.isAvailable === true ||
            s.isAvailable === "true";

        return searchable.includes(query)
            && (!category || s.serviceCategory === category)
            && (
                availability === "" ||
                String(available) === availability
            );
    });


    // SORT SERVICES
    rows.sort((a, b) => {

        if (sort === "price-asc") {
            return Number(a.servicePrice) - Number(b.servicePrice);
        }

        if (sort === "price-desc") {
            return Number(b.servicePrice) - Number(a.servicePrice);
        }

        if (sort === "duration-asc") {
            return Number(a.durationMinutes) - Number(b.durationMinutes);
        }

        return String(a.serviceName || "")
            .localeCompare(String(b.serviceName || ""));
    });


    if (!rows.length) {

        $("serviceTableBody").innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    No salon services match your filters.
                </td>
            </tr>
        `;

    } else {

        $("serviceTableBody").innerHTML = rows.map(s => {

            const available =
                s.isAvailable === true ||
                s.isAvailable === "true";

            return `
                <tr>

                    <td>
                        <div class="service-name">
                            ${escapeHTML(s.serviceName)}
                        </div>

                        <div class="service-id">
                            ID: ${escapeHTML(s.serviceId)}
                        </div>
                    </td>

                    <td>
                        <span class="category-pill">
                            ${escapeHTML(s.serviceCategory)}
                        </span>
                    </td>

                    <td>
                        ${escapeHTML(s.specialistName)}
                    </td>

                    <td class="duration">
                        ${escapeHTML(s.durationMinutes)} min
                    </td>

                    <td>
                        ${escapeHTML(s.genderCategory)}
                    </td>

                    <td class="price">
                        ${rupees(s.servicePrice)}
                    </td>

                    <td>
                        <span class="status-pill ${available ? "available" : "unavailable"}">
                            <i></i>
                            ${available ? "Available" : "Unavailable"}
                        </span>
                    </td>

                    <td>
                        <div class="action-group">

                            <button
                                class="action-btn view-btn"
                                data-action="view"
                                data-id="${escapeHTML(s.serviceId)}">
                                View
                            </button>

                            <button
                                class="action-btn edit-btn"
                                data-action="edit"
                                data-id="${escapeHTML(s.serviceId)}">
                                Edit
                            </button>

                            <button
                                class="action-btn delete-btn"
                                data-action="delete"
                                data-id="${escapeHTML(s.serviceId)}">
                                Delete
                            </button>

                        </div>
                    </td>

                </tr>
            `;

        }).join("");

    }

    $("recordCount").textContent =
        `Showing ${rows.length} of ${services.length} services`;
}



// ==================================================
// OPEN ADD SERVICE FORM
// ==================================================

function openAddForm() {

    $("serviceForm").reset();

    $("serviceId").value = "";

    $("modalTitle").textContent = "Add salon service";

    $("saveBtn").textContent = "Save service";

    $("isAvailable").value = "true";

    $("modalOverlay").classList.remove("hidden");

    $("serviceName").focus();
}



// ==================================================
// OPEN EDIT SERVICE FORM
// ==================================================

function openEditForm(id) {

    const s = services.find(
        item => String(item.serviceId) === String(id)
    );

    if (!s) {

        showAlert(
            "Service not found. Refresh the list and try again.",
            "error"
        );

        return;
    }

    $("serviceId").value = s.serviceId;

    $("serviceName").value = s.serviceName ?? "";

    $("serviceCategory").value = s.serviceCategory ?? "";

    $("specialistName").value = s.specialistName ?? "";

    $("servicePrice").value = s.servicePrice ?? "";

    $("durationMinutes").value = s.durationMinutes ?? "";

    $("genderCategory").value = s.genderCategory ?? "";

    $("isAvailable").value = String(s.isAvailable ?? true);

    $("modalTitle").textContent = "Edit salon service";

    $("saveBtn").textContent = "Update service";

    $("modalOverlay").classList.remove("hidden");

    $("serviceName").focus();
}



// CLOSE FORM
function closeForm() {

    $("modalOverlay").classList.add("hidden");

    $("serviceForm").reset();

    $("serviceId").value = "";
}



// GET FORM DATA
function formData() {

    return {

        serviceName: $("serviceName").value.trim(),

        serviceCategory: $("serviceCategory").value,

        specialistName: $("specialistName").value.trim(),

        servicePrice: Number($("servicePrice").value),

        durationMinutes: Number($("durationMinutes").value),

        genderCategory: $("genderCategory").value,

        isAvailable: $("isAvailable").value === "true"

    };
}



// VALIDATE FORM
function validate(data) {

    if (
        !data.serviceName ||
        !data.serviceCategory ||
        !data.specialistName ||
        !data.genderCategory
    ) {
        return "Please complete all required fields.";
    }

    if (
        !Number.isFinite(data.servicePrice) ||
        data.servicePrice <= 0
    ) {
        return "Service price must be greater than zero.";
    }

    if (
        !Number.isInteger(data.durationMinutes) ||
        data.durationMinutes <= 0
    ) {
        return "Duration must be a positive whole number of minutes.";
    }

    return "";
}



// ==================================================
// POST AND PUT OPERATIONS
// ==================================================

$("serviceForm").addEventListener("submit", async event => {

    event.preventDefault();

    const id = $("serviceId").value;

    const data = formData();

    const validationMessage = validate(data);

    if (validationMessage) {

        showAlert(validationMessage, "error");

        return;
    }

    const editing = Boolean(id);

    $("saveBtn").disabled = true;

    $("saveBtn").textContent =
        editing ? "Updating…" : "Saving…";


    try {

        const response = await fetch(
            editing
                ? `${API_URL}/${encodeURIComponent(id)}`
                : API_URL,
            {
                method: editing ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },

                body: JSON.stringify(data)
            }
        );

        const result = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(result, response));
        }

        closeForm();

        await loadServices();

        showAlert(
            editing
                ? "Salon service updated successfully."
                : "Salon service added successfully.",
            "success"
        );

    } catch (error) {

        showAlert(error.message, "error");

    } finally {

        $("saveBtn").disabled = false;

        $("saveBtn").textContent =
            editing ? "Update service" : "Save service";
    }

});



// ==================================================
// DELETE SALON SERVICE
// ==================================================

async function deleteService(id) {

    const s = services.find(
        item => String(item.serviceId) === String(id)
    );

    if (!s) {

        showAlert(
            "Service not found. Refresh the list and try again.",
            "error"
        );

        return;
    }

    if (!window.confirm(
        `Delete "${s.serviceName}"? This action cannot be undone.`
    )) {
        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: "DELETE",

                headers: {
                    Accept: "application/json"
                }
            }
        );

        const result = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(result, response));
        }

        await loadServices();

        showAlert(
            "Salon service deleted successfully.",
            "success"
        );

    } catch (error) {

        showAlert(error.message, "error");
    }

}



// ==================================================
// GET SALON SERVICE BY ID
// ==================================================

async function viewService(id) {

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                headers: {
                    Accept: "application/json"
                }
            }
        );

        const data = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(data, response));
        }

        if (!data || typeof data !== "object") {
            throw new Error("The service details could not be read.");
        }

        window.alert(

            `SERVICE DETAILS\n\n` +

            `ID: ${data.serviceId ?? ""}\n` +

            `Name: ${data.serviceName ?? ""}\n` +

            `Category: ${data.serviceCategory ?? ""}\n` +

            `Specialist: ${data.specialistName ?? ""}\n` +

            `Price: ${rupees(data.servicePrice)}\n` +

            `Duration: ${data.durationMinutes ?? ""} minutes\n` +

            `Gender: ${data.genderCategory ?? ""}\n` +

            `Availability: ${
                (data.isAvailable === true ||
                 data.isAvailable === "true")
                    ? "Available"
                    : "Unavailable"
            }`

        );

    } catch (error) {

        showAlert(error.message, "error");
    }

}



// ==================================================
// BUTTON EVENTS
// ==================================================

$("serviceTableBody").addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    if (button.dataset.action === "view") {
        viewService(button.dataset.id);
    }

    if (button.dataset.action === "edit") {
        openEditForm(button.dataset.id);
    }

    if (button.dataset.action === "delete") {
        deleteService(button.dataset.id);
    }

});


// ADD SERVICE BUTTON
$("addServiceBtn").addEventListener("click", openAddForm);


// REFRESH BUTTON
$("refreshBtn").addEventListener("click", loadServices);


// CLOSE MODAL BUTTON
$("closeModalBtn").addEventListener("click", closeForm);


// CANCEL BUTTON
$("cancelBtn").addEventListener("click", closeForm);


// SEARCH
$("searchInput").addEventListener("input", renderTable);


// CATEGORY FILTER
$("categoryFilter").addEventListener("change", renderTable);


// AVAILABILITY FILTER
$("availabilityFilter").addEventListener("change", renderTable);


// SORT FILTER
$("sortFilter").addEventListener("change", renderTable);


// CLOSE MODAL WHEN CLICKING OUTSIDE
$("modalOverlay").addEventListener("click", event => {

    if (event.target === $("modalOverlay")) {
        closeForm();
    }

});


// CLOSE MODAL USING ESCAPE KEY
document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        !$("modalOverlay").classList.contains("hidden")
    ) {
        closeForm();
    }

});
