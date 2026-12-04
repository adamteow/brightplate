// js/api/orderItemsApi.js (loaded via <script type="module">)
const ORDER_ITEMS_URL = "./data/order_items.json";
const EXTRA_ORDER_ITEMS_KEY = "bp_extra_order_items_v1";

function readExtraOrderItems() {
  try {
    const raw = localStorage.getItem(EXTRA_ORDER_ITEMS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function fetchOrderItems() {
  const res = await fetch(ORDER_ITEMS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${ORDER_ITEMS_URL} (${res.status})`);
  }
  const baseItems = await res.json();
  const extraItems = readExtraOrderItems();
  const baseIds = new Set(baseItems.map((i) => String(i.id)));
  const uniqueExtra = extraItems.filter((i) => !baseIds.has(String(i.id)));
  return [...baseItems, ...uniqueExtra];
}

// Swap this body to fetch("/api/order-items", { method: "POST", ... }) in Spring Boot
export async function addOrderItem(newItem) {
  const existing = await fetchOrderItems();
  const maxId = existing.reduce((max, i) => Math.max(max, Number(i.id) || 0), 0);

  const item = {
    id: newItem.id ?? maxId + 1,
    order_id: newItem.order_id ?? null, // null while in cart before checkout, set to order.id on purchase
    product_id: Number(newItem.product_id),
    product_name: String(newItem.product_name || "").trim(),
    quantity: Number(newItem.quantity) || 1,
    unit_price: Number(newItem.unit_price) || 0,
  };

  const extraItems = readExtraOrderItems();
  extraItems.push(item);
  localStorage.setItem(EXTRA_ORDER_ITEMS_KEY, JSON.stringify(extraItems));
  return item;
}
