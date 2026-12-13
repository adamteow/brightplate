const API_BASE = "http://localhost:3001";

export async function fetchResource(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`Request failed for ${path} (${res.status} ${res.statusText})`);
  }
  return res.json();
}

function matchesDietaryFilter(dietaryValue, targetDietary) {
  if (!targetDietary) return true;

  const target = String(targetDietary).trim().toLowerCase();

  if (Array.isArray(dietaryValue)) {
    return dietaryValue.some((tag) => String(tag).trim().toLowerCase() === target);
  }

  if (typeof dietaryValue === "string") {
    return dietaryValue
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .includes(target);
  }

  return false;
}

export function filterProducts(products, { dietary = "" } = {}) {
  if (!Array.isArray(products)) return [];

  return products.filter((product) => {
    if (product.availability === false) return false;
    return matchesDietaryFilter(product.dietary, dietary);
  });
}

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

runFilterExample();