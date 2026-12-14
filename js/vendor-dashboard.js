import { fetchProducts } from "../api/productsApi.js";
import { fetchOrders } from "../api/ordersApi.js";

async function init() {
  try {
    const [products, orders] = await Promise.all([fetchProducts(), fetchOrders()]);
    const totalBoxesEl = document.getElementById("stat-total-boxes");
    const totalOrdersEl = document.getElementById("stat-total-orders");

    if (totalBoxesEl) totalBoxesEl.textContent = String(products.length);
    if (totalOrdersEl) totalOrdersEl.textContent = String(orders.length);
  } catch (err) {
    console.error("Failed to load dashboard stats:", err);
  }
}

init();
