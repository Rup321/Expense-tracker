/**
 * ============================================================================
 * API LAYER — matches Rupali's real Express backend (confirmed from Postman).
 * Every response is wrapped like: { result: { success, message, result | data } }
 * ============================================================================
 */

const API = (() => {

  const BASE_URL = "http://localhost:3000/api";

  // JWT is stored in localStorage, sent back as "Authorization: Bearer <token>".
  const TOKEN_KEY = "ledger_token";
  const USER_KEY = "ledger_user";

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function setSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  function getUser() {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  /**
   * Generic request helper.
   * CONFIRMED: every response (success or error) is wrapped as
   *   { result: { success: bool, message: "...", result: {...} | data: [...] } }
   * So we unwrap `raw.result` once here and hand back that inner envelope —
   * callers then read `.result` (single object) or `.data` (list) off it.
   */
  async function request(path, { method = "GET", body, auth = true } = {}) {
    const headers = { "Content-Type": "application/json" };

    if (auth) {
      const token = getToken();
      if (token) headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const raw = await res.json().catch(() => null);
    const envelope = (raw && raw.result) || raw || {};

    if (!res.ok || envelope.success === false) {
      throw new Error(envelope.message || `Request failed (${res.status})`);
    }

    return envelope; // { success, message, result?, data?, totalRecords? }
  }

  // ---------------------------------------------------------------------
  // AUTH ENDPOINTS
  // CONFIRMED: POST /auth/register body: { fullName, email, userName, password }
  //   returns envelope.result: { id, userName, email, roleId, fullName, ... }
  // CONFIRMED: POST /auth/login body: { email, password }
  //   returns envelope.result: { token, userId, email }  (no fullName here)
  // ---------------------------------------------------------------------
  async function register({ fullName, email, username, password }) {
    const envelope = await request("/auth/register", {
      method: "POST",
      auth: false,
      body: { fullName, email, userName: username, password },
    });
    return envelope.result;
  }

  async function login({ email, password }) {
    const envelope = await request("/auth/login", {
      method: "POST",
      auth: false,
      body: { email, password },
    });
    const { token, userId, email: loggedInEmail } = envelope.result;
    setSession(token, { userId, email: loggedInEmail });
    return envelope.result;
  }

  function logout() {
    clearSession();
  }

  // ---------------------------------------------------------------------
  // EXPENSE ENDPOINTS
  // CONFIRMED field names from the backend: id, title, description, amount,
  // ExpenseDate, userId — NOT name/date. normalizeExpense() below translates
  // backend field names -> the internal shape { id, name, amount, date,
  // description } that the rest of the app (dashboard.js) works with, so
  // nothing outside this file needs to know about `title`/`ExpenseDate`.
  //
  // CONFIRMED: GET /expense       -> envelope.data   (array)
  // CONFIRMED: GET /expense/:id   -> envelope.result (single object)
  // CONFIRMED: POST /expense      -> envelope.result (created object)
  // CONFIRMED: PUT /expense/:id   -> envelope.result (updated object)
  // ASSUMPTION: DELETE /expense/:id -> envelope with just { success, message }
  //   (adjust deleteExpense() below if it actually returns something else)
  // ---------------------------------------------------------------------

  function normalizeExpense(raw) {
    if (!raw) return null;
    return {
      id: raw.id,
      name: raw.title,
      amount: Number(raw.amount),
      date: raw.ExpenseDate,
      description: raw.description || "",
    };
  }

  // Internal -> backend shape, used when sending create/update requests.
  function toBackendShape({ name, amount, date, description }) {
    return { title: name, amount, description, ExpenseDate: date };
  }

  async function listExpenses() {
    const envelope = await request("/expense", { method: "GET" });
    return (envelope.data || []).map(normalizeExpense);
  }

  async function createExpense(fields) {
    const envelope = await request("/expense", {
      method: "POST",
      body: toBackendShape(fields),
    });
    return normalizeExpense(envelope.result);
  }

  async function updateExpense(id, fields) {
    const envelope = await request(`/expense/${id}`, {
      method: "PUT",
      body: toBackendShape(fields),
    });
    return normalizeExpense(envelope.result);
  }

  async function deleteExpense(id) {
    return request(`/expense/${id}`, { method: "DELETE" });
  }

  return {
    getToken, getUser, clearSession,
    register, login, logout,
    listExpenses, createExpense, updateExpense, deleteExpense,
  };
})();