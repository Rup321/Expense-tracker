// Redirect to login if there's no session at all.
// (Real route protection still has to happen on the backend — this is
// just a UX nicety so a logged-out visitor doesn't see an empty shell.)
if (!API.getToken()) {
  window.location.href = "login.html";
}

// ASSUMPTION: display currency symbol. Change to "₹" or whatever your
// backend/locale expects — this is purely cosmetic and doesn't affect
// what's sent to the API.
const CURRENCY_SYMBOL = "$";

let expenses = [];
let editingId = null;

// ---------- View switching ----------
const navLinks = document.querySelectorAll(".nav-link");
const views = document.querySelectorAll(".view");

function showView(name) {
  views.forEach((v) => v.classList.toggle("is-active", v.id === `view-${name}`));
  navLinks.forEach((b) => b.classList.toggle("is-active", b.dataset.view === name));
  if (name === "add" && editingId === null) {
    resetExpenseForm(); // ensure a fresh "Add" form when navigated to directly
  }
}

document.querySelectorAll("[data-view]").forEach((el) => {
  el.addEventListener("click", () => showView(el.dataset.view));
});

// ---------- User greeting / logout ----------
const user = API.getUser();
if (user) {
  document.getElementById("userGreeting").textContent = `Hi, ${user.email}`;
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  API.logout();
  window.location.href = "login.html";
});

// ---------- Toast ----------
let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 2500);
}

// ---------- Formatting helpers ----------
function formatAmount(n) {
  return `${CURRENCY_SYMBOL}${Number(n).toFixed(2)}`;
}
function formatDate(d) {
  // ASSUMPTION: backend sends an ISO date string (e.g. "2024-08-09" or
  // full ISO datetime). If it sends dd-mm-yyyy instead, this needs updating.
  const date = new Date(d);
  if (isNaN(date)) return d;
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
function toInputDate(d) {
  // Convert whatever the backend sends into yyyy-mm-dd for the <input type="date">.
  const date = new Date(d);
  if (isNaN(date)) return "";
  return date.toISOString().slice(0, 10);
}

// ---------- Load + render expenses ----------
async function loadExpenses() {
  try {
    expenses = await API.listExpenses();
    renderExpenseList();
    renderStats();
  } catch (err) {
    showToast(err.message || "Could not load expenses.");
  }
}

function renderStats() {
  const total = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  document.getElementById("statCount").textContent = expenses.length;
  document.getElementById("statTotal").textContent = formatAmount(total);
  document.getElementById("listTotal").textContent = `Total: ${formatAmount(total)}`;
}

function renderExpenseList() {
  const listEl = document.getElementById("expenseList");
  const emptyEl = document.getElementById("expenseListEmpty");
  const template = document.getElementById("expenseRowTemplate");

  listEl.innerHTML = "";

  if (expenses.length === 0) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  // Most recent first.
  const sorted = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

  sorted.forEach((expense) => {
    const node = template.content.cloneNode(true);
    const row = node.querySelector(".expense-row");
    row.dataset.id = expense.id;

    node.querySelector(".expense-stamp").textContent = (expense.name || "?").charAt(0).toUpperCase();
    node.querySelector(".expense-name").textContent = expense.name;
    node.querySelector(".expense-desc").textContent = expense.description || "";
    node.querySelector(".expense-date").textContent = formatDate(expense.date);
    node.querySelector(".expense-amount").textContent = formatAmount(expense.amount);

    node.querySelector(".edit-btn").addEventListener("click", () => startEdit(expense));
    node.querySelector(".delete-btn").addEventListener("click", () => handleDelete(expense.id));

    listEl.appendChild(node);
  });
}

// ---------- Add / edit form ----------
const form = document.getElementById("expenseForm");
const formTitle = document.getElementById("addFormTitle");
const submitBtn = document.getElementById("expenseSubmitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formError = document.getElementById("expenseFormError");

function resetExpenseForm() {
  editingId = null;
  form.reset();
  document.getElementById("expenseId").value = "";
  formTitle.textContent = "Add new expense";
  submitBtn.querySelector(".btn-label").textContent = "Add expense";
  cancelEditBtn.hidden = true;
  formError.hidden = true;
}

function startEdit(expense) {
  editingId = expense.id;
  document.getElementById("expenseId").value = expense.id;
  document.getElementById("expenseName").value = expense.name;
  document.getElementById("expenseAmount").value = expense.amount;
  document.getElementById("expenseDate").value = toInputDate(expense.date);
  document.getElementById("expenseDescription").value = expense.description || "";

  formTitle.textContent = "Update expense";
  submitBtn.querySelector(".btn-label").textContent = "Update expense";
  cancelEditBtn.hidden = false;
  formError.hidden = true;

  showView("add");
}

cancelEditBtn.addEventListener("click", resetExpenseForm);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  formError.hidden = true;

  const payload = {
    name: document.getElementById("expenseName").value.trim(),
    amount: parseFloat(document.getElementById("expenseAmount").value),
    date: document.getElementById("expenseDate").value,
    description: document.getElementById("expenseDescription").value.trim(),
  };

  submitBtn.disabled = true;

  try {
    if (editingId) {
      const updated = await API.updateExpense(editingId, payload);
      const idx = expenses.findIndex((x) => x.id === editingId);
      if (idx !== -1) expenses[idx] = updated;
      showToast("Expense updated.");
    } else {
      const created = await API.createExpense(payload);
      expenses.push(created);
      showToast("Expense added.");
    }
    renderExpenseList();
    renderStats();
    resetExpenseForm();
    showView("list");
  } catch (err) {
    formError.textContent = err.message || "Could not save this expense.";
    formError.hidden = false;
  } finally {
    submitBtn.disabled = false;
  }
});

// ---------- Delete ----------
async function handleDelete(id) {
  if (!confirm("Delete this expense? This can't be undone.")) return;
  try {
    await API.deleteExpense(id);
    expenses = expenses.filter((x) => x.id !== id);
    renderExpenseList();
    renderStats();
    showToast("Expense deleted.");
  } catch (err) {
    showToast(err.message || "Could not delete this expense.");
  }
}

// ---------- Init ----------
loadExpenses();