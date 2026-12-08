
// Get HTML elements
const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const dateWrapper = document.querySelector(".date-wrapper");

const totalIncomeElement = document.getElementById("totalIncome");
const totalExpenseElement = document.getElementById("totalExpense");
const balanceElement = document.getElementById("balance");

const recentTransactionsElement =
    document.getElementById("recentTransactions");

const transactionTable = document.getElementById("transactionTable");

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");

const themeToggle = document.getElementById("themeToggle");
const exportButton = document.getElementById("exportButton");

// Load saved transactions
let transactions = [];

try {
    transactions = JSON.parse(localStorage.getItem("transactions")) || [];
} catch (error) {
    transactions = [];
}

// Format currency
function formatCurrency(amount) {
    return Number(amount).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    });
}

// Save transactions in local storage
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Date display format
function formatDate(date) {
    if (!date) return "";

    const parts = date.split("-");

    if (parts.length !== 3) return date;

    return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

// Update date placeholder
function updateDatePlaceholder() {
    if (dateInput.value) {
        dateWrapper.classList.add("has-value");
    } else {
        dateWrapper.classList.remove("has-value");
    }
}

dateInput.addEventListener("change", updateDatePlaceholder);
dateInput.addEventListener("input", updateDatePlaceholder);

// Clicking the date field opens the date picker where supported
dateWrapper.addEventListener("click", function () {
    if (typeof dateInput.showPicker === "function") {
        try {
            dateInput.showPicker();
        } catch (error) {
            dateInput.focus();
        }
    } else {
        dateInput.focus();
    }
});

// Update dashboard totals
function updateSummary() {
    let income = 0;
    let expense = 0;

    transactions.forEach(function (transaction) {
        if (transaction.type === "income") {
            income += Number(transaction.amount);
        } else {
            expense += Number(transaction.amount);
        }
    });

    const balance = income - expense;

    totalIncomeElement.textContent = formatCurrency(income);
    totalExpenseElement.textContent = formatCurrency(expense);
    balanceElement.textContent = formatCurrency(balance);

    document.getElementById("analyticsIncome").textContent =
        formatCurrency(income);

    document.getElementById("analyticsExpense").textContent =
        formatCurrency(expense);

    document.getElementById("analyticsBalance").textContent =
        formatCurrency(balance);
}

// Add transaction
transactionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0 ||
        !type || !category || !date) {
        alert("Please fill in all fields correctly.");
        return;
    }

    const transaction = {
        id: (window.crypto && crypto.randomUUID)
            ? crypto.randomUUID()
            : String(Date.now()),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);

    saveTransactions();
    transactionForm.reset();
    updateDatePlaceholder();

    renderAll();

    alert("Transaction saved successfully!");
});

// Recent transactions
function renderRecentTransactions() {
    recentTransactionsElement.innerHTML = "";

    const recentTransactions = [...transactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5);

    if (recentTransactions.length === 0) {
        recentTransactionsElement.innerHTML =
            '<p class="empty-message">No transactions yet.</p>';
        return;
    }

    recentTransactions.forEach(function (transaction) {
        const isIncome = transaction.type === "income";

        const item = document.createElement("div");
        item.className = "recent-item";

        const left = document.createElement("div");
        left.className = "recent-left";

        const icon = document.createElement("div");
        icon.className = "transaction-icon";
        icon.textContent = isIncome ? "↗" : "↘";

        const details = document.createElement("div");
        details.className = "recent-details";

        const title = document.createElement("h4");
        title.textContent = transaction.description;

        const subtitle = document.createElement("p");
        subtitle.textContent =
            `${transaction.category} · ${formatDate(transaction.date)}`;

        details.append(title, subtitle);
        left.append(icon, details);

        const amount = document.createElement("span");
        amount.className = isIncome
            ? "recent-amount income-text"
            : "recent-amount expense-text";

        amount.textContent =
            `${isIncome ? "+" : "−"} ${formatCurrency(transaction.amount)}`;

        item.append(left, amount);
        recentTransactionsElement.appendChild(item);
    });
}

// Update category filter options

function updateCategoryFilter() {
    const categories = [
        "Salary",
        "Food",
        "Education",
        "Shopping",
        "Travel",
        "Bills",
        "Healthcare",
        "Entertainment",
        "Other"
    ];

    const selectedValue = filterCategory.value || "all";

    filterCategory.innerHTML =
        '<option value="all">All Categories</option>';

    categories.forEach(function (category) {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        filterCategory.appendChild(option);
    });

    filterCategory.value = categories.includes(selectedValue)
        ? selectedValue
        : "all";
}

// Render transactions table
function renderTable() {
    transactionTable.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();
    const selectedType = filterType.value;
    const selectedCategory = filterCategory.value;

    const filteredTransactions = [...transactions]
        .filter(function (transaction) {
            const matchesSearch =
                transaction.description.toLowerCase().includes(searchText) ||
                transaction.category.toLowerCase().includes(searchText);

            const matchesType =
                selectedType === "all" ||
                transaction.type === selectedType;

            const matchesCategory =
                selectedCategory === "all" ||
                transaction.category === selectedCategory;

            return matchesSearch && matchesType && matchesCategory;
        })
        .sort((a, b) => b.date.localeCompare(a.date));

    if (filteredTransactions.length === 0) {
        transactionTable.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    No transactions found.
                </td>
            </tr>
        `;
        return;
    }

    filteredTransactions.forEach(function (transaction) {
        const row = document.createElement("tr");

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = transaction.description;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = transaction.category;

        const dateCell = document.createElement("td");
        dateCell.textContent = formatDate(transaction.date);

        const typeCell = document.createElement("td");
        typeCell.textContent =
            transaction.type.charAt(0).toUpperCase() +
            transaction.type.slice(1);

        const amountCell = document.createElement("td");
        amountCell.textContent = formatCurrency(transaction.amount);
        amountCell.className = transaction.type === "income"
            ? "income-text"
            : "expense-text";

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function () {
            deleteTransaction(transaction.id);
        });

        actionCell.appendChild(deleteButton);

        row.append(
            descriptionCell,
            categoryCell,
            dateCell,
            typeCell,
            amountCell,
            actionCell
        );

        transactionTable.appendChild(row);
    });
}

// Delete transaction
function deleteTransaction(id) {
    const confirmed = confirm("Are you sure you want to delete this transaction?");

    if (!confirmed) return;

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    saveTransactions();
    renderAll();
}

// Search and filters
searchInput.addEventListener("input", renderTable);
filterType.addEventListener("change", renderTable);

filterCategory.addEventListener("change", renderTable);

// Export transactions as CSV
exportButton.addEventListener("click", function () {
    if (transactions.length === 0) {
        alert("No transactions available to export.");
        return;
    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(function (transaction) {
        return [
            transaction.description,
            transaction.amount,
            transaction.type,
            transaction.category,
            transaction.date
        ];
    });

    const csvContent = [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "transactions.csv";
    link.click();

    URL.revokeObjectURL(url);
});

// Page navigation
const navigationButtons = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");

function showPage(pageName) {
    pages.forEach(page => {
        page.classList.toggle("active-page", page.id === pageName);
    });

    navigationButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    if (pageName === "analytics") {
        drawCharts();
    }

    window.location.hash = pageName;
}

navigationButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        showPage(button.dataset.page);
    });
});

document.querySelectorAll("[data-goto]").forEach(function (button) {
    button.addEventListener("click", function () {
        showPage(button.dataset.goto);
    });
});

// Dark mode
themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    localStorage.setItem("darkMode", isDark ? "enabled" : "disabled");

    drawCharts();
});

// Restore dark mode
if (localStorage.getItem("darkMode") === "enabled") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️ Light Mode";
}

// Monthly bar chart
function drawMonthlyChart() {
    const canvas = document.getElementById("monthlyChart");
    const ctx = canvas.getContext("2d");

    const width = canvas.clientWidth;
    const height = 260;
    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    ctx.scale(pixelRatio, pixelRatio);

    ctx.clearRect(0, 0, width, height);

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const incomeData = Array(12).fill(0);
    const expenseData = Array(12).fill(0);

    transactions.forEach(function (transaction) {
        const month = Number(transaction.date.split("-")[1]) - 1;

        if (month >= 0 && month < 12) {
            if (transaction.type === "income") {
                incomeData[month] += Number(transaction.amount);
            } else {
                expenseData[month] += Number(transaction.amount);
            }
        }
    });

    const maxValue = Math.max(
        ...incomeData,
        ...expenseData,
        100
    );

    const left = 42;
    const right = 10;
    const top = 15;
    const bottom = 35;

    const chartWidth = width - left - right;
    const chartHeight = height - top - bottom;

    const textColor = document.body.classList.contains("dark-mode")
        ? "#aaa8bc"
        : "#858b98";

    ctx.font = "11px Arial";
    ctx.fillStyle = textColor;
    ctx.strokeStyle = document.body.classList.contains("dark-mode")
        ? "#45415a"
        : "#e8e9ef";

    for (let i = 0; i <= 4; i++) {
        const y = top + (chartHeight / 4) * i;

        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(width - right, y);
        ctx.stroke();

        const value = maxValue * (1 - i / 4);
        ctx.fillText(
            value >= 1000
                ? "₹" + (value / 1000).toFixed(0) + "k"
                : "₹" + value.toFixed(0),
            2,
            y + 4
        );
    }

    const groupWidth = chartWidth / 12;
    const barWidth = Math.min(10, groupWidth * 0.3);

    months.forEach(function (month, index) {
        const center = left + groupWidth * index + groupWidth / 2;

        const incomeHeight =
            (incomeData[index] / maxValue) * chartHeight;

        const expenseHeight =
            (expenseData[index] / maxValue) * chartHeight;

        ctx.fillStyle = "#159b76";
        ctx.fillRect(
            center - barWidth - 1,
            top + chartHeight - incomeHeight,
            barWidth,
            incomeHeight
        );

        ctx.fillStyle = "#df626b";
        ctx.fillRect(
            center + 1,
            top + chartHeight - expenseHeight,
            barWidth,
            expenseHeight
        );

        ctx.fillStyle = textColor;
        ctx.textAlign = "center";
        ctx.fillText(month, center, height - 10);
    });

    ctx.textAlign = "left";
}

// Expense category doughnut chart
function drawCategoryChart() {
    const canvas = document.getElementById("categoryChart");
    const ctx = canvas.getContext("2d");

    const width = canvas.clientWidth;
    const height = 260;
    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    ctx.scale(pixelRatio, pixelRatio);

    ctx.clearRect(0, 0, width, height);

    const categoryTotals = {};

    transactions.forEach(function (transaction) {
        if (transaction.type === "expense") {
            categoryTotals[transaction.category] =
                (categoryTotals[transaction.category] || 0) +
                Number(transaction.amount);
        }
    });

    const entries = Object.entries(categoryTotals);
    const total = entries.reduce((sum, item) => sum + item[1], 0);

    const legend = document.getElementById("categoryLegend");
    legend.innerHTML = "";

    const colors = [
        "#7561d8",
        "#159b76",
        "#df626b",
        "#e5a642",
        "#3994cf",
        "#bd72c7",
        "#6b829b",
        "#c58a63",
        "#7c9a55"
    ];

    if (total === 0) {
        ctx.beginPath();
        ctx.arc(width / 2, 125, 75, 0, Math.PI * 2);
        ctx.strokeStyle = "#d9d9e3";
        ctx.lineWidth = 25;
        ctx.stroke();

        ctx.fillStyle = document.body.classList.contains("dark-mode")
            ? "#aaa8bc"
            : "#858b98";

        ctx.font = "13px Arial";
        ctx.textAlign = "center";
        ctx.fillText("No expense data", width / 2, 130);
        return;
    }

    let startAngle = -Math.PI / 2;

    entries.forEach(function (entry, index) {
        const category = entry[0];
        const amount = entry[1];

        const sliceAngle = (amount / total) * Math.PI * 2;
        const endAngle = startAngle + sliceAngle;

        ctx.beginPath();
        ctx.arc(width / 2, 125, 75, startAngle, endAngle);
        ctx.strokeStyle = colors[index % colors.length];
        ctx.lineWidth = 25;
        ctx.stroke();

        const legendItem = document.createElement("div");
        legendItem.className = "legend-item";

        const colorBox = document.createElement("span");
        colorBox.className = "legend-color";
        colorBox.style.backgroundColor =
            colors[index % colors.length];

        const label = document.createElement("span");
        label.textContent =
            `${category} (${((amount / total) * 100).toFixed(1)}%)`;

        legendItem.append(colorBox, label);
        legend.appendChild(legendItem);

        startAngle = endAngle;
    });

    ctx.fillStyle = document.body.classList.contains("dark-mode")
        ? "#f3f2fa"
        : "#20243a";

    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";
    ctx.fillText(formatCurrency(total), width / 2, 130);
}

// Draw all charts
function drawCharts() {
    drawMonthlyChart();
    drawCategoryChart();
}

// Render all sections
function renderAll() {
    updateSummary();
    renderRecentTransactions();
    updateCategoryFilter();
    renderTable();
    drawCharts();
}

// Initial page setup
const startingPage = window.location.hash.replace("#", "");

if (["dashboard", "transactions", "analytics"].includes(startingPage)) {
    showPage(startingPage);
} else {
    showPage("dashboard");
}

updateDatePlaceholder();
renderAll();

// Redraw charts when the browser window changes size
window.addEventListener("resize", function () {
    if (document.getElementById("analytics").classList.contains("active-page")) {
        drawCharts();
    }
});
