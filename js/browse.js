// Relative path to the local JSON file (requires serving over HTTP, e.g., Live Server, not file://)
const DATA_URL = "./data/products.json";

// Shared in-memory state so other functions can read/update data without re-fetching every time
const state = {
  products: [], // Array of product objects loaded from products.json
  cartCount: 0, // Number of items currently in the cart
  cartTotal: 0  // Running total cost of items in the cart
};

// Asynchronously fetches and parses the JSON product list
async function fetchProducts() {
  // Send an HTTP GET request to DATA_URL and wait for the server/file response
  const res = await fetch(DATA_URL);

  // fetch() only rejects on network failure, so check res.ok for HTTP errors like 404 or 500
  if (!res.ok) {
    throw new Error(`Failed to fetch ${DATA_URL} (${res.status})`);
  }

  // Parse the JSON response body into a JavaScript array/object and return it
  return res.json();
}