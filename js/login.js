import { fetchUsers } from "../api/usersApi.js";

const CURRENT_USER_KEY = "bp_current_user_v1";

document.getElementById("login-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = String(new FormData(e.target).get("email") || "").trim().toLowerCase();
  const statusEl = document.getElementById("login-status");

  try {
    const users = await fetchUsers();
    const user = users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      if (statusEl) statusEl.textContent = "User not found.";
      return;
    }

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    window.location.href = user.role === "vendor" ? "./vendor-dashboard.html" : "./account.html";
  } catch (err) {
    console.error("Login failed:", err);
  }
});
