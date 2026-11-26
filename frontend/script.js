const API = "http://localhost:5000/api";
const content = document.getElementById("pageContent");
const pageTitle = document.getElementById("pageTitle");
const messageBox = document.getElementById("message");

const modules = {
  patients: {
    title: "Patients",
    endpoint: "patients",
    id: "patient_id",
    columns: ["patient_id", "full_name", "age", "gender", "phone", "address"],
    fields: [
      { name: "full_name", label: "Full name", required: true },
      { name: "age", label: "Age", type: "number" },
      { name: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Other"] },
      { name: "phone", label: "Phone" },
      { name: "address", label: "Address", full: true }
    ]
  },
  doctors: {
    title: "Doctors",
    endpoint: "doctors",
    id: "doctor_id",
    columns: ["doctor_id", "full_name", "specialization", "phone", "department_id"],
    fields: [
      { name: "full_name", label: "Doctor name", required: true },
      { name: "specialization", label: "Specialization", required: true },
      { name: "phone", label: "Phone" },
      { name: "department_id", label: "Department ID", type: "number" }
    ]
  },
  departments: {
    title: "Departments",
    endpoint: "departments",
    id: "department_id",
    columns: ["department_id", "department_name", "description"],
    fields: [
      { name: "department_name", label: "Department name", required: true },
      { name: "description", label: "Description", full: true }
    ]
  },
  appointments: {
    title: "Appointments",
    endpoint: "appointments",
    id: "appointment_id",
    columns: ["appointment_id", "patient_id", "doctor_id", "appointment_date", "appointment_time", "status"],
    fields: [
      { name: "patient_id", label: "Patient ID", type: "number", required: true },
      { name: "doctor_id", label: "Doctor ID", type: "number", required: true },
      { name: "appointment_date", label: "Date", type: "date", required: true },
      { name: "appointment_time", label: "Time", type: "time", required: true },
      { name: "status", label: "Status", type: "select", options: ["Scheduled", "Completed", "Cancelled"] }
    ]
  },
  bills: {
    title: "Billing",
    endpoint: "bills",
    id: "bill_id",
    columns: ["bill_id", "patient_id", "amount", "bill_date", "payment_status", "description"],
    fields: [
      { name: "patient_id", label: "Patient ID", type: "number", required: true },
      { name: "amount", label: "Amount", type: "number", required: true },
      { name: "bill_date", label: "Bill date", type: "date", required: true },
      { name: "payment_status", label: "Payment status", type: "select", options: ["Paid", "Pending"] },
      { name: "description", label: "Description", full: true }
    ]
  }
};

let currentPage = "dashboard";
let currentRows = [];
let editingId = null;

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function showMessage(text, isError = false) {
  messageBox.textContent = text;
  messageBox.className = `message${isError ? " error" : ""}`;
  window.scrollTo({ top: 0, behavior: "smooth" });
  setTimeout(() => messageBox.classList.add("hidden"), 3500);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

function navigate(page) {
  currentPage = page;
  editingId = null;
  document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });
  pageTitle.textContent = page === "dashboard" ? "Dashboard" : modules[page].title;
  if (page === "dashboard") loadDashboard();
  else loadModule(page);
}

async function loadDashboard() {
  try {
    const stats = await apiRequest("/dashboard");
    content.innerHTML = `
      <div class="stats">
        ${statCard("Total Patients", stats.patients, "♙")}
        ${statCard("Total Doctors", stats.doctors, "⚕")}
        ${statCard("Appointments", stats.appointments, "▣")}
        ${statCard("Pending Bills", stats.pendingBills, "₹")}
      </div>
      <div class="panel">
        <div class="panel-head"><h2>Welcome to CarePoint</h2></div>
        <p class="muted">Manage hospital patients, doctors, departments, appointments and billing from one place.</p>
        <p class="muted">Choose a module from the left menu to get started.</p>
      </div>
      <div class="panel">
        <h2>Project information</h2>
        <p class="muted">This application uses HTML, CSS and JavaScript for the frontend, Node.js and Express for the API, and MySQL for permanent database storage.</p>
      </div>`;
  } catch (error) {
    content.innerHTML = `<div class="panel"><h2>Unable to load dashboard</h2><p class="muted">${escapeHtml(error.message)}. Make sure the backend is running and MySQL is connected.</p></div>`;
  }
}

function statCard(label, value, icon) {
  return `<div class="stat-card"><span class="stat-icon">${icon}</span><p>${label}</p><strong>${value}</strong></div>`;
}

async function loadModule(page) {
  const config = modules[page];
  try {
    currentRows = await apiRequest(`/${config.endpoint}`);
    renderTable(page, currentRows);
  } catch (error) {
    content.innerHTML = `<div class="panel"><h2>Could not load ${config.title}</h2><p class="muted">${escapeHtml(error.message)}</p></div>`;
  }
}

function renderTable(page, rows) {
  const config = modules[page];
  content.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <div><h2>All ${config.title}</h2><p class="muted">${rows.length} record(s) found</p></div>
        <button class="btn" id="addButton">+ Add ${config.title.slice(0, -1) || config.title}</button>
      </div>
      <div class="toolbar"><input id="searchInput" placeholder="Search records..."></div>
      <div class="table-wrap">
        <table>
          <thead><tr>${config.columns.map(col => `<th>${col.replaceAll("_", " ")}</th>`).join("")}<th>Actions</th></tr></thead>
          <tbody id="tableBody">${tableRows(page, rows)}</tbody>
        </table>
      </div>
    </div>
    <div id="formPanel"></div>`;

  document.getElementById("addButton").addEventListener("click", () => showForm(page));
  document.getElementById("searchInput").addEventListener("input", event => {
    const query = event.target.value.toLowerCase();
    const filtered = rows.filter(row => Object.values(row).some(value => String(value ?? "").toLowerCase().includes(query)));
    document.getElementById("tableBody").innerHTML = tableRows(page, filtered);
    attachRowActions(page);
  });
  attachRowActions(page);
}

function tableRows(page, rows) {
  const config = modules[page];
  if (!rows.length) return `<tr><td class="empty" colspan="${config.columns.length + 1}">No records found.</td></tr>`;
  return rows.map(row => `
    <tr>
      ${config.columns.map(col => `<td>${escapeHtml(row[col])}</td>`).join("")}
      <td><div class="actions">
        <button class="btn secondary edit-btn" data-id="${row[config.id]}">Edit</button>
        <button class="btn danger delete-btn" data-id="${row[config.id]}">Delete</button>
      </div></td>
    </tr>`).join("");
}

function attachRowActions(page) {
  const config = modules[page];
  document.querySelectorAll(".edit-btn").forEach(button => {
    button.addEventListener("click", () => {
      const row = currentRows.find(item => String(item[config.id]) === button.dataset.id);
      if (row) showForm(page, row);
    });
  });
  document.querySelectorAll(".delete-btn").forEach(button => {
    button.addEventListener("click", async () => {
      if (!confirm("Are you sure you want to delete this record?")) return;
      try {
        await apiRequest(`/${config.endpoint}/${button.dataset.id}`, { method: "DELETE" });
        showMessage("Record deleted successfully.");
        loadModule(page);
      } catch (error) { showMessage(error.message, true); }
    });
  });
}

function showForm(page, row = null) {
  const config = modules[page];
  editingId = row ? row[config.id] : null;
  const panel = document.getElementById("formPanel");
  panel.innerHTML = `
    <div class="panel">
      <div class="panel-head"><h2>${row ? "Edit" : "Add"} ${config.title.slice(0, -1) || config.title}</h2></div>
      <form id="recordForm">
        <div class="form-grid">
          ${config.fields.map(field => fieldHtml(field, row)).join("")}
        </div>
        <div class="form-actions">
          <button type="button" class="btn secondary" id="cancelButton">Cancel</button>
          <button type="submit" class="btn">${row ? "Update" : "Save"} Record</button>
        </div>
      </form>
    </div>`;
  document.getElementById("cancelButton").addEventListener("click", () => panel.innerHTML = "");
  document.getElementById("recordForm").addEventListener("submit", event => saveRecord(event, page));
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function fieldHtml(field, row) {
  const value = row ? row[field.name] ?? "" : "";
  const required = field.required ? "required" : "";
  const type = field.type || "text";
  const className = field.full ? "field full" : "field";
  if (type === "select") {
    return `<div class="${className}"><label>${field.label}</label><select name="${field.name}" ${required}>
      <option value="">Select ${field.label}</option>
      ${field.options.map(option => `<option value="${option}" ${value === option ? "selected" : ""}>${option}</option>`).join("")}
    </select></div>`;
  }
  return `<div class="${className}"><label>${field.label}</label><input name="${field.name}" type="${type}" value="${escapeHtml(value)}" ${required}></div>`;
}

async function saveRecord(event, page) {
  event.preventDefault();
  const config = modules[page];
  const formData = new FormData(event.target);
  const body = Object.fromEntries(formData.entries());
  Object.keys(body).forEach(key => {
    if (body[key] === "") body[key] = null;
    else if (["age", "department_id", "patient_id", "doctor_id", "amount"].includes(key)) body[key] = Number(body[key]);
  });

  try {
    if (editingId) {
      await apiRequest(`/${config.endpoint}/${editingId}`, { method: "PUT", body: JSON.stringify(body) });
      showMessage("Record updated successfully.");
    } else {
      await apiRequest(`/${config.endpoint}`, { method: "POST", body: JSON.stringify(body) });
      showMessage("Record added successfully.");
    }
    loadModule(page);
  } catch (error) { showMessage(error.message, true); }
}

document.querySelectorAll(".nav-link").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.page));
});

navigate("dashboard");
