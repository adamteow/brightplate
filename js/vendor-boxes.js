import { fetchProducts } from "../api/productsApi.js";

async function init() {
  const listEl = document.getElementById("vendor-box-list");
  if (!listEl) return;

  try {
    const products = await fetchProducts();
    listEl.innerHTML = products
      .map((p) => `<li>${p.product_name} — $${Number(p.price).toFixed(2)} (MOQ ${p.min_order_qty})</li>`)
      .join("");
  } catch (err) {
    console.error("Failed to load vendor boxes:", err);
  }
}

init();
