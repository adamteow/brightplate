import { fetchOrders } from "../api/ordersApi.js";

async function init() {
  const listEl = document.getElementById("vendor-orders-list");
  if (!listEl) return;

  try {
    const orders = await fetchOrders();
    listEl.innerHTML = orders
      .map((o) => `<tr><td>${o.order_number}</td><td>${o.delivery_date}</td><td>${o.delivery_status}</td><td>$${Number(o.sub_total).toFixed(2)}</td></tr>`)
      .join("");
  } catch (err) {
    console.error("Failed to load vendor orders:", err);
  }
}

init();
