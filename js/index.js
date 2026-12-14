import { fetchProducts } from "../api/productsApi.js";

async function init() {
  const featuredEl = document.getElementById("featured-products");
  if (!featuredEl) return;

  try {
    const products = await fetchProducts();
    const topThree = products.slice(0, 3);
    featuredEl.innerHTML = topThree
      .map(
        (p) => `
        <article class="card">
          <img src="${p.images?.[0] || "./images/placeholder.jpg"}" alt="${p.product_name}" />
          <h3>${p.product_name}</h3>
          <p>$${Number(p.price).toFixed(2)} · ${p.calories} kcal</p>
          <a href="./detail.html?id=${p.id}">View Box</a>
        </article>
      `
      )
      .join("");
  } catch (err) {
    console.error("Failed to load featured products:", err);
  }
}

init();
