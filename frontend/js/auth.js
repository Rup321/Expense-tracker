// If already logged in, skip straight to the dashboard.
if (API.getToken()) {
  window.location.href = "dashboard.html";
}

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

function showError(el, msg) {
  el.textContent = msg;
  el.hidden = false;
}
function hideError(el) {
  el.hidden = true;
}

if (loginForm) {
  const errorEl = document.getElementById("formError");
  const btn = document.getElementById("loginBtn");

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideError(errorEl);

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    btn.disabled = true;
    btn.querySelector(".btn-label").textContent = "Logging in…";

    try {
      await API.login({ email, password });
      window.location.href = "dashboard.html";
    } catch (err) {
      showError(errorEl, err.message || "Could not log in. Check your credentials.");
      btn.disabled = false;
      btn.querySelector(".btn-label").textContent = "Log in";
    }
  });
}

if (registerForm) {
  const errorEl = document.getElementById("formError");
  const successEl = document.getElementById("formSuccess");
  const btn = document.getElementById("registerBtn");

  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideError(errorEl);
    successEl.hidden = true;

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    btn.disabled = true;
    btn.querySelector(".btn-label").textContent = "Registering…";

    try {
      await API.register({ fullName, email, username, password });
      successEl.textContent = "Account created — redirecting to log in…";
      successEl.hidden = false;
      setTimeout(() => (window.location.href = "login.html"), 1200);
    } catch (err) {
      showError(errorEl, err.message || "Could not register. Try a different username.");
      btn.disabled = false;
      btn.querySelector(".btn-label").textContent = "Register";
    }
  });
}