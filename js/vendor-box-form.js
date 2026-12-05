import { addProduct } from "../api/productsApi.js";

document.getElementById("vendor-product-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const statusEl = document.getElementById("form-status");

  try {
    const created = await addProduct({
      product_name: formData.get("product_name"),
      description: formData.get("description"),
      price: formData.get("price"),
      min_order_qty: formData.get("min_order_qty"),
      calories: formData.get("calories"),
      cuisine: formData.get("cuisine"),
    });
    if (statusEl) statusEl.textContent = `Added "${created.product_name}" (ID: ${created.id}).`;
    e.target.reset();
  } catch (err) {
    console.error("Failed to add product:", err);
  }
});
