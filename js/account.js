import { fetchOrders } from "../api/ordersApi.js";

async function init() {
  const currentUser = JSON.parse(localStorage.getItem("bp_current_user_v1") || "null");
  const profileEl = document.getElementById("account-profile");
  const ordersEl = document.getElementById("account-orders");

  if (profileEl && currentUser) {
    profileEl.innerHTML = `<h2>${currentUser.name}</h2><p>${currentUser.email}</p>`;
  }

  try {
    const orders = await fetchOrders();
    const myOrders = currentUser
      ? orders.filter((o) => Number(o.user_id) === Number(currentUser.id))
      : orders;

    if (ordersEl) {
      ordersEl.innerHTML = myOrders
        .map((o) => `<p>${o.order_number} · ${o.delivery_status} · $${Number(o.sub_total).toFixed(2)}</p>`)
        .join("");
    }
  } catch (err) {
    console.error("Failed to load account orders:", err);
  }
}

init();
