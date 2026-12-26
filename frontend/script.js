
// ==========================================
// EXPENSE TRACKER 2.0
// Frontend + Spring Boot + JWT Authentication
// ==========================================

const API_URL = "http://localhost:8080/api/transactions";
const AUTH_URL = "http://localhost:8080/api/auth";

// ==========================================
// GLOBAL VARIABLES
// ==========================================

let authToken = localStorage.getItem("expenseTrackerToken");
let loggedInName = localStorage.getItem("expenseTrackerName") || "User";

let editingId = null;
let allTransactions = [];

let incomeExpenseChart = null;
let categoryChart = null;

// ==========================================
// HTML ELEMENTS
// ==========================================

const form = document.getElementById("transactionForm");

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const descriptionInput = document.getElementById("description");

const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");

const transactionList = document.getElementById("transactionList");
const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");

const reportMonth = document.getElementById("reportMonth");
const exportButton = document.getElementById("exportButton");
const formMessage = document.getElementById("formMessage");

const authScreen = document.getElementById("authScreen");
const dashboardApp = document.getElementById("dashboardApp");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginMessage = document.getElementById("loginMessage");
const registerMessage = document.getElementById("registerMessage");

const loginButton = document.getElementById("loginButton");
const registerButton = document.getElementById("registerButton");

// ==========================================
// AUTHENTICATION FUNCTIONS
// ==========================================

function setAuthMessage(element, message, success = false) {
    element.textContent = message;
    element.classList.toggle("success-message", success);
}

function showAuthMode(mode) {

    const loginMode = mode === "login";

    loginForm.hidden = !loginMode;
    registerForm.hidden = loginMode;

    document.getElementById("showLoginButton")
        .classList.toggle("active", loginMode);

    document.getElementById("showRegisterButton")
        .classList.toggle("active", !loginMode);

    setAuthMessage(loginMessage, "");
    setAuthMessage(registerMessage, "");
}

function showDashboard() {

    authScreen.hidden = true;
    dashboardApp.hidden = false;

    document.getElementById("welcomeName").textContent =
        loggedInName;

    document.getElementById("profileInitial").textContent =
        (loggedInName.trim()[0] || "U").toUpperCase();

    loadTransactions();
}

function showLoginScreen() {

    authToken = null;

    localStorage.removeItem("expenseTrackerToken");
    localStorage.removeItem("expenseTrackerName");
    localStorage.removeItem("expenseTrackerEmail");

    allTransactions = [];

    dashboardApp.hidden = true;
    authScreen.hidden = false;

    showAuthMode("login");
}

// ==========================================
// API FETCH WITH JWT TOKEN
// ==========================================

async function apiFetch(url, options = {}) {

    if (!authToken) {
        showLoginScreen();
        throw new Error("Please login to continue.");
    }

    const headers = {
        ...(options.headers || {}),
        "Authorization": `Bearer ${authToken}`
    };

    // IMPORTANT:
    // Use fetch(), NOT apiFetch() here.
    // Calling apiFetch() again would cause recursion.

    const response = await fetch(url, {
        ...options,
        headers
    });

    if (response.status === 401) {
        showLoginScreen();
        throw new Error("Session expired. Please login again.");
    }

    return response;
}

// ==========================================
// LOGIN
// ==========================================

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    setAuthMessage(loginMessage, "");

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    try {

        const response = await fetch(`${AUTH_URL}/login`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: document.getElementById("loginEmail").value.trim(),
                password: document.getElementById("loginPassword").value
            })
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                result.message || "Invalid email or password."
            );
        }

        if (!result.token) {
            throw new Error("Login token not received.");
        }

        // Save login information

        authToken = result.token;
        loggedInName = result.name || "User";

        localStorage.setItem("expenseTrackerToken", authToken);
        localStorage.setItem("expenseTrackerName", loggedInName);
        localStorage.setItem("expenseTrackerEmail", result.email || "");

        loginForm.reset();

        showDashboard();

    } catch (error) {

        setAuthMessage(
            loginMessage,
            error.message || "Unable to login."
        );

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Login";
    }
});

// ==========================================
// REGISTER
// ==========================================

registerForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    setAuthMessage(registerMessage, "");

    registerButton.disabled = true;
    registerButton.textContent = "Creating account...";

    try {

        const response = await fetch(`${AUTH_URL}/register`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                name: document.getElementById("registerName").value.trim(),

                email: document.getElementById("registerEmail").value.trim(),

                password: document.getElementById("registerPassword").value

            })
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                result.message || "Unable to create account."
            );
        }

        const registeredEmail =
            document.getElementById("registerEmail").value.trim();

        document.getElementById("loginEmail").value =
            registeredEmail;

        document.getElementById("loginPassword").value = "";

        registerForm.reset();

        showAuthMode("login");

        setAuthMessage(
            loginMessage,
            "Account created successfully. Please login.",
            true
        );

    } catch (error) {

        setAuthMessage(
            registerMessage,
            error.message || "Unable to create account."
        );

    } finally {

        registerButton.disabled = false;
        registerButton.textContent = "Create Account";
    }
});

// ==========================================
// AUTH BUTTONS
// ==========================================

document.getElementById("showLoginButton")
    .addEventListener("click", () => {
        showAuthMode("login");
    });

document.getElementById("showRegisterButton")
    .addEventListener("click", () => {
        showAuthMode("register");
    });

document.getElementById("logoutButton")
    .addEventListener("click", () => {
        showLoginScreen();
    });

// ==========================================
// DATE FUNCTIONS
// ==========================================

function getToday() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getCurrentMonth() {
    return getToday().slice(0, 7);
}

dateInput.value = getToday();
reportMonth.value = getCurrentMonth();

// ==========================================
// CURRENCY FORMAT
// ==========================================

function formatCurrency(amount) {

    return Number(amount || 0).toLocaleString("en-IN", {

        style: "currency",

        currency: "INR",

        minimumFractionDigits: 2
    });
}

// ==========================================
// FORM MESSAGE
// ==========================================

function showFormMessage(message, success = false) {

    formMessage.textContent = message;

    formMessage.classList.toggle(
        "success-message",
        success
    );
}

// ==========================================
// LOAD TRANSACTIONS
// ==========================================

async function loadTransactions() {

    transactionList.innerHTML =
        '<p class="empty-message">Loading transactions...</p>';

    try {

        const response = await apiFetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load transactions.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Unexpected backend response.");
        }

        allTransactions = data;

        updateSummary();
        displayTransactions();
        updateCharts();
        updateMonthlyReport();

    } catch (error) {

        console.error("Load error:", error);

        // Do not show a backend error after a 401
        // because the user has already been redirected.

        if (!authToken) {
            return;
        }

        transactionList.innerHTML = "";

        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent =
            "Cannot connect to backend. Make sure Spring Boot is running.";

        transactionList.appendChild(message);
    }
}

// ==========================================
// UPDATE SUMMARY
// ==========================================

function updateSummary() {

    let totalIncome = 0;
    let totalExpense = 0;

    allTransactions.forEach(transaction => {

        const amount = Number(transaction.amount) || 0;

        if (transaction.type === "INCOME") {
            totalIncome += amount;
        }

        if (transaction.type === "EXPENSE") {
            totalExpense += amount;
        }
    });

    document.getElementById("income").textContent =
        formatCurrency(totalIncome);

    document.getElementById("expense").textContent =
        formatCurrency(totalExpense);

    document.getElementById("balance").textContent =
        formatCurrency(totalIncome - totalExpense);
}

// ==========================================
// DISPLAY TRANSACTIONS
// ==========================================

function displayTransactions() {

    const searchText =
        searchInput.value.toLowerCase().trim();

    const selectedType = filterType.value;

    const filteredTransactions = allTransactions.filter(transaction => {

        const title =
            (transaction.title || "").toLowerCase();

        const category =
            (transaction.category || "").toLowerCase();

        const description =
            (transaction.description || "").toLowerCase();

        const matchesSearch =
            title.includes(searchText) ||
            category.includes(searchText) ||
            description.includes(searchText);

        const matchesType =
            selectedType === "ALL" ||
            transaction.type === selectedType;

        return matchesSearch && matchesType;
    });

    transactionList.innerHTML = "";

    if (filteredTransactions.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No transactions found.";

        transactionList.appendChild(message);

        return;
    }

    const sortedTransactions = [...filteredTransactions].sort((a, b) => {

        return (b.date || "").localeCompare(a.date || "");

    });

    sortedTransactions.forEach(transaction => {

        const item = document.createElement("div");

        item.className = "transaction-item";

        // Transaction information

        const info = document.createElement("div");

        info.className = "transaction-info";

        const title = document.createElement("h3");

        title.textContent = transaction.title || "Untitled";

        const category = document.createElement("p");

        category.textContent =
            `${transaction.category || "No category"} • ${transaction.date || ""}`;

        const description = document.createElement("p");

        description.textContent =
            transaction.description || "";

        info.append(title, category, description);

        // Amount and actions

        const right = document.createElement("div");

        right.className = "transaction-right";

        const amount = document.createElement("span");

        amount.className = "transaction-amount";

        if (transaction.type === "INCOME") {

            amount.classList.add("amount-income");

            amount.textContent =
                "+ " + formatCurrency(transaction.amount);

        } else {

            amount.classList.add("amount-expense");

            amount.textContent =
                "- " + formatCurrency(transaction.amount);
        }

        const actions = document.createElement("div");

        actions.className = "action-buttons";

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            editTransaction(transaction.id);
        });

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        actions.append(editButton, deleteButton);

        right.append(amount, actions);

        item.append(info, right);

        transactionList.appendChild(item);
    });
}

// ==========================================
// ADD / UPDATE TRANSACTION
// ==========================================

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    showFormMessage("");

    const transaction = {

        title: titleInput.value.trim(),

        amount: Number(amountInput.value),

        type: typeInput.value,

        category: categoryInput.value.trim(),

        date: dateInput.value,

        description: descriptionInput.value.trim()
    };

    // Validation

    if (!transaction.title) {

        showFormMessage("Title is required.");

        titleInput.focus();

        return;
    }

    if (!Number.isFinite(transaction.amount) ||
        transaction.amount <= 0) {

        showFormMessage("Enter an amount greater than zero.");

        amountInput.focus();

        return;
    }

    if (!transaction.category) {

        showFormMessage("Category is required.");

        categoryInput.focus();

        return;
    }

    if (!transaction.date) {

        showFormMessage("Date is required.");

        dateInput.focus();

        return;
    }

    const url = editingId !== null
        ? `${API_URL}/${editingId}`
        : API_URL;

    const method = editingId !== null
        ? "PUT"
        : "POST";

    try {

        submitButton.disabled = true;

        submitButton.textContent =
            editingId !== null ? "Updating..." : "Adding...";

        const response = await apiFetch(url, {

            method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(transaction)
        });

        const result = await response.json().catch(() => null);

        if (!response.ok) {

            if (result?.errors) {

                showFormMessage(
                    Object.values(result.errors).join(", ")
                );

            } else {

                showFormMessage(
                    result?.message || "Unable to save transaction."
                );
            }

            return;
        }

        const wasEditing = editingId !== null;

        resetForm();

        await loadTransactions();

        showFormMessage(

            wasEditing
                ? "Transaction updated successfully!"
                : "Transaction added successfully!",

            true
        );

    } catch (error) {

        console.error("Save error:", error);

        showFormMessage(error.message || "Backend connection failed.");

    } finally {

        submitButton.disabled = false;

        submitButton.textContent =
            editingId === null
                ? "Add Transaction"
                : "Update Transaction";
    }
});

// ==========================================
// EDIT TRANSACTION
// ==========================================

function editTransaction(id) {

    const transaction = allTransactions.find(item =>
        String(item.id) === String(id)
    );

    if (!transaction) {

        alert("Transaction not found.");

        return;
    }

    editingId = transaction.id;

    titleInput.value = transaction.title || "";

    amountInput.value = transaction.amount ?? "";

    typeInput.value = transaction.type || "EXPENSE";

    categoryInput.value = transaction.category || "";

    dateInput.value = transaction.date || getToday();

    descriptionInput.value = transaction.description || "";

    document.getElementById("formHeading").textContent =
        "Edit Transaction";

    submitButton.textContent = "Update Transaction";

    cancelButton.hidden = false;

    showFormMessage("");

    document.querySelector(".form-section").scrollIntoView({
        behavior: "smooth"
    });
}

// ==========================================
// DELETE TRANSACTION
// ==========================================

async function deleteTransaction(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) {
        return;
    }

    try {

        const response = await apiFetch(`${API_URL}/${id}`, {

            method: "DELETE"

        });

        if (!response.ok) {

            const result = await response.json().catch(() => null);

            alert(
                result?.message || "Unable to delete transaction."
            );

            return;
        }

        if (String(editingId) === String(id)) {
            resetForm();
        }

        await loadTransactions();

    } catch (error) {

        console.error("Delete error:", error);

        if (authToken) {
            alert(error.message || "Backend connection failed.");
        }
    }
}

// ==========================================
// RESET FORM
// ==========================================

function resetForm() {

    form.reset();

    editingId = null;

    dateInput.value = getToday();

    document.getElementById("formHeading").textContent =
        "Add Transaction";

    submitButton.textContent = "Add Transaction";

    cancelButton.hidden = true;

    showFormMessage("");
}

cancelButton.addEventListener("click", resetForm);

// ==========================================
// SEARCH AND FILTER
// ==========================================

searchInput.addEventListener("input", displayTransactions);

filterType.addEventListener("change", displayTransactions);

// ==========================================
// MONTHLY REPORT
// ==========================================

function updateMonthlyReport() {

    const selectedMonth = reportMonth.value;

    const monthlyTransactions = allTransactions.filter(transaction => {

        return transaction.date &&
            transaction.date.slice(0, 7) === selectedMonth;

    });

    let monthlyIncome = 0;
    let monthlyExpense = 0;

    monthlyTransactions.forEach(transaction => {

        const amount = Number(transaction.amount) || 0;

        if (transaction.type === "INCOME") {
            monthlyIncome += amount;
        }

        if (transaction.type === "EXPENSE") {
            monthlyExpense += amount;
        }
    });

    const monthlySavings =
        monthlyIncome - monthlyExpense;

    document.getElementById("monthlyIncome").textContent =
        formatCurrency(monthlyIncome);

    document.getElementById("monthlyExpense").textContent =
        formatCurrency(monthlyExpense);

    document.getElementById("monthlySavings").textContent =
        formatCurrency(monthlySavings);

    document.getElementById("reportCount").textContent =
        `${monthlyTransactions.length} transactions found`;
}

reportMonth.addEventListener("change", updateMonthlyReport);

// ==========================================
// CSV EXPORT
// ==========================================

function exportCSV() {

    const selectedMonth = reportMonth.value;

    if (!selectedMonth) {

        alert("Please select a month.");

        return;
    }

    const monthlyTransactions = allTransactions.filter(transaction => {

        return transaction.date &&
            transaction.date.slice(0, 7) === selectedMonth;

    });

    if (monthlyTransactions.length === 0) {

        alert("No transactions available for this month.");

        return;
    }

    const headers = [

        "ID",
        "Title",
        "Amount",
        "Type",
        "Category",
        "Description",
        "Date"

    ];

    const rows = monthlyTransactions.map(transaction => [

        transaction.id,
        transaction.title,
        transaction.amount,
        transaction.type,
        transaction.category,
        transaction.description,
        transaction.date

    ]);

    function escapeCSV(value) {

        let text = String(value ?? "");

        if (/^[=+\-@\t\r]/.test(text)) {
            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    }

    const csvContent = [

        headers.map(escapeCSV).join(","),

        ...rows.map(row =>
            row.map(escapeCSV).join(",")
        )

    ].join("\r\n");

    const blob = new Blob(

        ["\uFEFF" + csvContent],

        { type: "text/csv;charset=utf-8;" }

    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        `Expense_Report_${selectedMonth}.csv`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

exportButton.addEventListener("click", exportCSV);

// ==========================================
// CHARTS
// ==========================================

function updateCharts() {

    let totalIncome = 0;
    let totalExpense = 0;

    const categoryTotals = {};

    allTransactions.forEach(transaction => {

        const amount = Number(transaction.amount) || 0;

        if (transaction.type === "INCOME") {

            totalIncome += amount;
        }

        if (transaction.type === "EXPENSE") {

            totalExpense += amount;

            const category = transaction.category || "Other";

            categoryTotals[category] =
                (categoryTotals[category] || 0) + amount;
        }
    });

    if (typeof Chart === "undefined") {

        console.error("Chart.js could not be loaded.");

        return;
    }

    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
    }

    if (categoryChart) {
        categoryChart.destroy();
    }

    const incomeCanvas =
        document.getElementById("incomeExpenseChart");

    const categoryCanvas =
        document.getElementById("categoryChart");

    // Income vs Expense chart

    incomeExpenseChart = new Chart(incomeCanvas, {

        type: "bar",

        data: {

            labels: ["Income", "Expense"],

            datasets: [{

                label: "Amount",

                data: [totalIncome, totalExpense],

                backgroundColor: ["#22c55e", "#f87171"],

                borderRadius: 8

            }]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                }
            },

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: {
                        color: "#94a3b8"
                    },

                    grid: {
                        color: "#26334c"
                    }
                },

                x: {

                    ticks: {
                        color: "#94a3b8"
                    },

                    grid: {
                        display: false
                    }
                }
            }
        }
    });

    // Expense by category chart

    const categories = Object.keys(categoryTotals);

    const values = Object.values(categoryTotals);

    categoryChart = new Chart(categoryCanvas, {

        type: "doughnut",

        data: {

            labels: categories.length
                ? categories
                : ["No Expenses"],

            datasets: [{

                data: values.length
                    ? values
                    : [1],

                backgroundColor: [

                    "#38bdf8",
                    "#818cf8",
                    "#f472b6",
                    "#facc15",
                    "#4ade80",
                    "#fb923c",
                    "#a78bfa",
                    "#2dd4bf"

                ],

                borderWidth: 0

            }]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    position: "bottom",

                    labels: {
                        color: "#cbd5e1"
                    }
                }
            }
        }
    });
}

// ==========================================
// START APPLICATION
// ==========================================

function startApplication() {

    // Read the latest saved token again

    authToken = localStorage.getItem("expenseTrackerToken");

    loggedInName =
        localStorage.getItem("expenseTrackerName") || "User";

    if (authToken) {

        // Existing login session

        showDashboard();

    } else {

        // No saved login session

        authScreen.hidden = false;
        dashboardApp.hidden = true;

        showAuthMode("login");
    }
}

// Script is loaded at the bottom of index.html.
// DOM elements are already available here.

startApplication();
