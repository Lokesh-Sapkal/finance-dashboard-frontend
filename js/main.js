let transactionsData = [
    { date: "2026-02-14", amount: 8356, category: "food", type: "expense" },
    { date: "2026-03-02", amount: 95050, category: "salary", type: "income" },
    { date: "2026-03-25", amount: 16526, category: "shopping", type: "expense" },
    { date: "2026-04-16", amount: 60000, category: "business", type: "income" },
    { date: "2026-01-14", amount: 651, category: "light bill", type: "expense" }
];

const ADMIN = {
    id: "admin",
    pass: "admin@123"
};

const role = document.getElementById('role');

const nav = document.getElementById('main-nav');

const welcomeMsg = document.getElementById('welcome-msg');

const db = document.getElementById('dashboard');
const balance = document.getElementById('balance');
const income = document.getElementById('income');
const expense = document.getElementById('expense');
const highCat = document.getElementById('high-category');

const tr = document.getElementById('transaction');
const add = document.getElementById('add');
const date = document.getElementById('date');
const amount = document.getElementById('amount');
const category = document.getElementById('category');
const type = document.getElementById('type');
const sub = document.getElementById('submit');
const ref = document.getElementById('refresh');
const tabRow = document.getElementById('table-row');
const transactions = document.getElementById('transactions')
const types = document.getElementById('types');
const search = document.getElementById('search');
const searchInput = document.getElementById('searchInput');

const login = document.getElementById('login');
const loginId = document.getElementById('admin-id');
const loginPass = document.getElementById('admin-pass');
const submit = document.getElementById('sub');
const exit = document.getElementById('exit');

role.addEventListener('change', changeRole);

sub.addEventListener('click', addTransaction);
ref.addEventListener('click', refresh);
types.addEventListener('change', filterTransaction);
search.addEventListener('click', searchTransaction);

submit.addEventListener('click', handleAdminLogin);
exit.addEventListener('click', handleExit);

function changeRole(e) {
    if (role.value === "admin") {
        adminLogin();
        add.style.display = 'grid';
    }
    else {
        add.style.display = 'none';
    }

    renderTransactions(transactionsData);
}

function adminLogin() {
    welcomeMsg.style.display = 'none';
    tr.style.display = 'none';
    db.style.display = 'none';
    nav.style.display = 'none';

    login.style.display = 'block';
}

function handleAdminLogin() {
    if ((loginId.value === '') || (loginPass.value === '')) {
        alert("Please enter your id and password.");
    }
    else if ((loginId.value === ADMIN.id) && (loginPass.value === ADMIN.pass)) {
        nav.style.display = 'flex';

        login.style.display = 'none';
        loginId.value = "";
        loginPass.value = "";

        navigateMenu('dashboard');
        renderTransactions(transactionsData);
    }
    else {
        alert("Invalid id or password.");
    }
}

function handleExit() {
    role.value = "viewer";
    nav.style.display = 'flex';
    welcomeMsg.style.display = 'block';
    add.style.display = 'none';

    login.style.display = 'none';
    loginId.value = "";
    loginPass.value = "";

    renderTransactions(transactionsData);
}

function navigateMenu(value) {
    welcomeMsg.style.display = 'none';

    if (value === "dashboard") {
        tr.style.display = 'none';
        db.style.display = 'block';

        renderCharts();
        showInsights();
    }
    else {
        db.style.display = 'none';
        tr.style.display = 'block';
    }
}

function renderTransactions(data) {
    transactions.innerHTML = "";

    if (data.length === 0) {
        transactions.innerHTML = "<p>No transactions found</p>";
        return;
    }

    transactions.innerHTML += `
        <div id="table-head">
            <li>Date</li>
            <li>Amount</li>
            <li>Category</li>
            <li>Type</li>
        </div>
    `;

    role.value === "admin" ? document.getElementById('table-head').style.width = '80%' : "";

    data.forEach((t, index) => {
        const row = document.createElement("div");
        row.id = "table-row";

        row.innerHTML = `
            <li>${t.date}</li>
            <li>${t.amount}</li>
            <li>${t.category}</li>
            <li>${t.type}</li>
            ${role.value === "admin" ? `<button class="del" onclick="deleteTransaction(${transactionsData.indexOf(t)})">Delete</button>` : ""}
        `;

        transactions.appendChild(row);
    });
}

function addTransaction(e) {
    e.preventDefault();

    if (date.value === "" || amount.value === "" || category.value === "") {
        alert("Please fill in all required fields.");
        return;
    }

    const newTran = {
        date: date.value,
        amount: Number(amount.value),
        category: category.value.toLowerCase(),
        type: type.value
    };

    transactionsData.push(newTran);

    renderTransactions(transactionsData);
    updateDashboard();
    renderCharts();
    showInsights();
    refresh();
}

function refresh(e) {
    date.value = "";
    amount.value = "";
    category.value = "";
    type.value = "income";
}

function deleteTransaction(index) {
    transactionsData.splice(index, 1);
    renderTransactions(transactionsData);
    updateDashboard();
    renderCharts();
    showInsights();
}

function updateDashboard() {
    let inc = 0, exp = 0;

    transactionsData.forEach(t => {
        if (t.type === "income") inc += t.amount;
        else exp += t.amount;
    });

    balance.innerText = inc - exp;
    income.innerText = inc;
    expense.innerText = exp;
}

function filterTransaction() {
    const val = types.value;

    if (val === "") {
        renderTransactions(transactionsData);
    } else {
        const filtered = transactionsData.filter(t => t.type === val);
        renderTransactions(filtered);
    }
}

function searchTransaction() {
    const val = searchInput.value.toLowerCase();
    const filtered = transactionsData.filter(t => t.category.toLowerCase().includes(val));

    renderTransactions(filtered);
}

function showInsights() {
    let categoryMap = {};

    transactionsData.forEach(t => {
        if (t.type === "expense") {
            categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
        }
    });

    let maxCat = "";
    let maxVal = 0;

    for (let cat in categoryMap) {
        if (categoryMap[cat] > maxVal) {
            maxVal = categoryMap[cat];
            maxCat = cat;
        }
    }

    highCat.innerHTML = `${maxCat}` || "No Data";
}

let lineChart, pieChart;

function renderCharts() {

    let dates = transactionsData.map(t => t.date);
    let amounts = transactionsData.map(t => t.amount);

    let categoryMap = {};

    transactionsData.forEach(t => {
        if (t.type === "expense") {
            categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
        }
    });

    let categories = Object.keys(categoryMap);
    let values = Object.values(categoryMap);

    if (lineChart) lineChart.destroy();
    if (pieChart) pieChart.destroy();

    lineChart = new Chart(document.getElementById("lineChart"), {
        type: "line",
        data: {
            labels: dates,
            datasets: [{
                label: "Transaction Amount",
                data: amounts,
                borderWidth: 2,
                fill: false
            }]
        }
    });

    pieChart = new Chart(document.getElementById("pieChart"), {
        type: "pie",
        data: {
            labels: categories,
            datasets: [{
                label: "Expenses",
                data: values,
                borderWidth: 1
            }]
        }
    });
}

renderTransactions(transactionsData);
updateDashboard();
renderCharts();
showInsights();