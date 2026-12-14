// API Test Script for RESTful endpoints
const API_BASE = "http://localhost:3001";

// Configuration
const ENDPOINTS = {
  users: `${API_BASE}/api/users`,
  products: `${API_BASE}/api/products`,
  orders: `${API_BASE}/api/orders`,
  orderItems: `${API_BASE}/api/order_items`,
};

// Fetch helper function to handle  error responses
async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed for ${url} (${res.status} ${res.statusText})`);
  }
  return res.json();
}

// Load all data from multiple endpoints concurrently
async function loadAllData() {
  try {
    const [users, products, orders, orderItems] = await Promise.all([
      fetchJson(ENDPOINTS.users),
      fetchJson(ENDPOINTS.products),
      fetchJson(ENDPOINTS.orders),
      fetchJson(ENDPOINTS.orderItems),
    ]);

    const data = { users, products, orders, orderItems };

    console.log("Users:", users);
    console.log("Products:", products);
    console.log("Orders:", orders);
    console.log("Order items:", orderItems);

    return data;
  } catch (err) {
    console.error("Error loading API data:", err);
    throw err;
  }
}

// Execute the load function when script runs
loadAllData();