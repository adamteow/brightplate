import { fetchProducts } from "../api/productsApi.js";

const COMPARE_KEY = "bp_compare_ids_v1";

function getCompareIds() {
  try {
    return JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]").slice(0, 3);
  } catch {
    return [];
  }
}

function removeCompareId(id) {
  const updated = getCompareIds().filter((x) => x !== String(id));
  localStorage.setItem(COMPARE_KEY, JSON.stringify(updated));
}

async function renderCompare() {
  const container = document.getElementById("compare-view");
  if (!container) return;

  const ids = getCompareIds();
  if (!ids.length) {
    container.innerHTML = `<p>No items selected. <a href="./browse.html">Browse boxes</a></p>`;
    return;
  }

  try {
    const products = await fetchProducts();
    const selected = products.filter((p) => ids.includes(String(p.id)));

    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Spec</th>
            ${selected.map((p) => `<th>${p.product_name}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          <tr><td>Price</td>${selected.map((p) => `<td>$${Number(p.price).toFixed(2)}</td>`).join("")}</tr>
          <tr><td>Calories</td>${selected.map((p) => `<td>${p.calories} kcal</td>`).join("")}</tr>
          <tr><td>MOQ</td>${selected.map((p) => `<td>${p.min_order_qty}</td>`).join("")}</tr>
          <tr><td>Allergens</td>${selected.map((p) => `<td>${p.allergens?.join(", ") || "None"}</td>`).join("")}</tr>
          <tr>
            <td>Action</td>
            ${selected.map((p) => `<td><button data-remove-id="${p.id}">Remove</button></td>`).join("")}
          </tr>
        </tbody>
      </table>
    `;
  } catch (err) {
    console.error("Failed to load compare view:", err);
  }
}

document.getElementById("compare-view")?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-remove-id]");
  if (!btn) return;
  removeCompareId(btn.dataset.removeId);
  renderCompare();
});

renderCompare();
