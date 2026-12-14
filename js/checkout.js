import { fetchOrderItems } from "../api/orderItemsApi.js";
import { addOrder } from "../api/ordersApi.js";

async function init() {
  const summaryEl = document.getElementById("checkout-summary");
  const form = document.getElementById("checkout-form");

  try {
    const items = await fetchOrderItems();
    const cartItems = items.filter((i) => i.order_id === null);
    const subTotal = cartItems.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);

    if (summaryEl) {
      summaryEl.innerHTML = cartItems.length
        ? cartItems.map((i) => `<p>${i.product_name} × ${i.quantity} — $${(i.quantity * i.unit_price).toFixed(2)}</p>`).join("") +
          `<strong>Subtotal: $${subTotal.toFixed(2)}</strong>`
        : "<p>Your order is empty.</p>";
    }

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const createdOrder = await addOrder({
        user_id: Number(formData.get("user_id") || 7),
        delivery_date: String(formData.get("delivery_date") || ""),
        delivery_time: String(formData.get("delivery_time") || ""),
        delivery_address: String(formData.get("delivery_address") || ""),
        sub_total: subTotal,
        delivery_fee: 15,
        payment_method: String(formData.get("payment_method") || "CARD"),
      });
      document.getElementById("checkout-status").textContent = `Order placed: ${createdOrder.order_number}`;
    });
  } catch (err) {
    console.error("Checkout init failed:", err);
  }
}

init();
