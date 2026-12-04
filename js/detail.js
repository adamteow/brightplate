import { fetchProducts } from "../api/productsApi.js";
import { addOrderItem } from "../api/orderItemsApi.js";

async function init() {
  const container = document.getElementById("product-detail");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");

  try {
    const products = await fetchProducts();
    const product = products.find((p) => String(p.id) === String(productId));

    if (!product) {
      container.innerHTML = "<p>Product not found.</p>";
      return;
    }

    container.innerHTML = `
      <h1>${product.product_name}</h1>
      <p>${product.description}</p>
      <p>Price: $${Number(product.price).toFixed(2)} | MOQ: ${product.min_order_qty} | Calories: ${product.calories} kcal</p>
      <label>
        Quantity:
        <input id="order-qty" type="number" min="${product.min_order_qty}" value="${product.min_order_qty}" />
      </label>
      <button id="add-to-order-btn" type="button">Add to Order</button>
      <p id="detail-status"></p>
    `;

    document.getElementById("add-to-order-btn")?.addEventListener("click", async () => {
      const qty = Number(document.getElementById("order-qty").value) || product.min_order_qty;
      await addOrderItem({
        order_id: null,
        product_id: product.id,
        product_name: product.product_name,
        quantity: qty,
        unit_price: product.price,
      });
      document.getElementById("detail-status").textContent = "Added to order!";
    });
  } catch (err) {
    console.error("Failed to load product detail:", err);
  }
}

init();
