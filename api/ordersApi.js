// js/api/ordersApi.js (loaded via <script type="module">)
const ORDERS_URL = "./data/orders.json";
const EXTRA_ORDERS_KEY = "bp_extra_orders_v1";

function readExtraOrders() {
  try {
    const raw = localStorage.getItem(EXTRA_ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function fetchOrders() {
  const res = await fetch(ORDERS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${ORDERS_URL} (${res.status})`);
  }
  const baseOrders = await res.json();
  const extraOrders = readExtraOrders();
  const baseIds = new Set(baseOrders.map((o) => String(o.id)));
  const uniqueExtra = extraOrders.filter((o) => !baseIds.has(String(o.id)));
  return [...baseOrders, ...uniqueExtra];
}

// Swap this body to fetch("/api/orders", { method: "POST", ... }) in Spring Boot
export async function addOrder(newOrder) {
  const existing = await fetchOrders();
  const maxId = existing.reduce((max, o) => Math.max(max, Number(o.id) || 0), 0);
  const nextId = newOrder.id ?? maxId + 1;

  const subTotal = Number(newOrder.sub_total) || 0;
  const deliveryFee = Number(newOrder.delivery_fee) || 0;
  const taxAmount = newOrder.tax_amount ?? Number((subTotal * 0.09).toFixed(2));

  const order = {
    id: nextId,
    order_number: newOrder.order_number || `BP-2026-${String(nextId).padStart(4, "0")}`,
    placed_at: newOrder.placed_at || new Date().toISOString(),
    user_id: Number(newOrder.user_id),
    delivery_status: newOrder.delivery_status || "PENDING",
    delivery_date: newOrder.delivery_date || "",
    delivery_time: newOrder.delivery_time || "",
    delivery_address: newOrder.delivery_address || "",
    sub_total: subTotal,
    delivery_fee: deliveryFee,
    tax_amount: Number(taxAmount),
    billing_address: newOrder.billing_address || newOrder.delivery_address || "",
    notes: newOrder.notes || "",
    payment_method: newOrder.payment_method || "CARD",
    payment_status: newOrder.payment_status || "PENDING",
  };

  const extraOrders = readExtraOrders();
  extraOrders.push(order);
  localStorage.setItem(EXTRA_ORDERS_KEY, JSON.stringify(extraOrders));
  return order;
}
