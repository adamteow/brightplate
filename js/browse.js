// API Test Script for RESTful endpoints

const API_BASE = "http://localhost:3001";

// Configuration
// Helper function to fetch data from the API base URL with error handling

async function fetchResource(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`Request failed for ${path} (${res.status} ${res.statusText})`);
  }
  return res.json();
}

// Filter logic functions
function matchesDietaryFilter(dietaryValue, targetDietary) {

  // If no dietary filter is applied, match all items
  if (!targetDietary) return true;
  // trim the string, change it to lowercase 
  const target = String(targetDietary).trim().toLowerCase();

  // Handle array format (multiple tags)
  if (Array.isArray(dietaryValue)) {
    return dietaryValue.some((tag) => String(tag).trim().toLowerCase() === target);
  }

  // Handle comma-separated string format
  if (typeof dietaryValue === "string") {
    return dietaryValue
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .includes(target);
  }

  return false;
}

// Exported product filtering function with availability check and dietary filter support
function filterProducts(products, { dietary = "" } = {}) {
  if (!Array.isArray(products)) return [];

  return products.filter((product) => {
    // Skip unavailable products
    if (product.availability === false) return false;
    // Apply dietary filter using the matchesDietaryFilter helper
    return matchesDietaryFilter(product.dietary, dietary);
  });
}

// Example function demonstrating product filtering from API and with dietary parameter
async function runFilterExample() {
  try {
    const products = await fetchResource("/api/products");
    const filtered = filterProducts(products, { dietary: "vegetarian" });

    console.log("Total products from API:", products.length);
    console.log("Filtered count (dietary = vegetarian):", filtered.length);
    console.log("Filtered products:", filtered);

    return filtered;
  } catch (err) {
    console.error("Failed to load or filter products:", err);
    throw err;
  }
}

// Execute the example when script runs
runFilterExample();