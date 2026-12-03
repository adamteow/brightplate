import { fetchProducts } from "../api/productsApi.js";

const COMPARE_KEY = "bp_compare_ids_v1";
let allProducts = [];

function getCompareIds() {
  try {
    return JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]");
  } catch {
    return [];
  }
}

function toggleCompare(id) {
  const ids = getCompareIds();
  const strId = String(id);
  const exists = ids.includes(strId);

  if (exists) {
    const updated = ids.filter((x) => x !== strId);
    localStorage.setItem(COMPARE_KEY, JSON.stringify(updated));
    return updated;
  }

  if (ids.length >= 3) {
    alert("You can compare up to 3 items at a time.");
    return ids;
  }

  const updated = [...ids, strId];
  localStorage.setItem(COMPARE_KEY, JSON.stringify(updated));
  return updated;
}

function renderProducts(list) {
  const grid = document.getElementById("box-grid");
  if (!grid) return;

  const compareIds = getCompareIds();
  grid.innerHTML = list
    .map(
      (p) => `
      <article class="card">
        <img src="${p.images?.[0] || "./images/placeholder.jpg"}" alt="${p.product_name}" />
        <h3>${p.product_name}</h3>
        <p>$${Number(p.price).toFixed(2)} · MOQ ${p.min_order_qty} · ${p.calories} kcal</p>
        <a href="./detail.html?id=${p.id}">Details</a>
        <button type="button" data-compare-id="${p.id}">
          ${compareIds.includes(String(p.id)) ? "Remove Compare" : "Compare"}
        </button>
      </article>
    `
    )
    .join("");
}

async function init() {
  try {
    allProducts = await fetchProducts();
    renderProducts(allProducts);

    document.getElementById("search-input")?.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase().trim();
      const filtered = allProducts.filter((p) =>
        p.product_name.toLowerCase().includes(q)
      );
      renderProducts(filtered);
    });

    document.getElementById("box-grid")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-compare-id]");
      if (!btn) return;
      toggleCompare(btn.dataset.compareId);
      renderProducts(allProducts);
    });
  } catch (err) {
    console.error("Failed to load browse catalog:", err);
  }
}

init();
