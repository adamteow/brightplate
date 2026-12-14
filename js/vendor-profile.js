import { fetchUsers } from "../api/usersApi.js";

async function init() {
  const profileEl = document.getElementById("vendor-profile-info");
  if (!profileEl) return;

  try {
    const users = await fetchUsers();
    const vendor = users.find((u) => u.role === "vendor") || users[0];
    if (vendor) {
      profileEl.innerHTML = `<h2>${vendor.company_name || vendor.name}</h2><p>${vendor.email}</p><p>${vendor.address}</p>`;
    }
  } catch (err) {
    console.error("Failed to load vendor profile:", err);
  }
}

init();
