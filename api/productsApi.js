// js/api/productsApi.js (loaded via <script type="module">)
const PRODUCTS_URL = "./data/products.json";
const EXTRA_PRODUCTS_KEY = "bp_extra_products_v1";

function readExtraProducts() {
  try {
    const raw = localStorage.getItem(EXTRA_PRODUCTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function fetchProducts() {
  const res = await fetch(PRODUCTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${PRODUCTS_URL} (${res.status})`);
  }
  const baseProducts = await res.json();
  const extraProducts = readExtraProducts();
  const baseIds = new Set(baseProducts.map((p) => String(p.id)));
  const uniqueExtra = extraProducts.filter((p) => !baseIds.has(String(p.id)));
  return [...baseProducts, ...uniqueExtra];
}

// Swap this body to fetch("/api/products", { method: "POST", ... }) in Spring Boot
export async function addProduct(newProduct) {
  const existing = await fetchProducts();
  const maxId = existing.reduce((max, p) => Math.max(max, Number(p.id) || 0), 100);

  const product = {
    id: newProduct.id ?? maxId + 1,
    user_id: Number(newProduct.user_id) || 1,
    category: newProduct.category || "bento",
    product_name: String(newProduct.product_name || "").trim(),
    description: String(newProduct.description || "").trim(),
    ingredients: Array.isArray(newProduct.ingredients) ? newProduct.ingredients : [],
    dietary: Array.isArray(newProduct.dietary) ? newProduct.dietary : [],
    allergens: Array.isArray(newProduct.allergens) ? newProduct.allergens : [],
    cuisine: newProduct.cuisine || "",
    calories: Number(newProduct.calories) || 0,
    rating: Number(newProduct.rating) || 0,
    price: Number(newProduct.price) || 0,
    min_order_qty: Number(newProduct.min_order_qty) || 1,
    lead_time_hours: Number(newProduct.lead_time_hours) || 24,
    availability: newProduct.availability !== false,
    images: Array.isArray(newProduct.images) && newProduct.images.length
      ? newProduct.images
      : ["./images/placeholder.jpg"],
  };

  const extraProducts = readExtraProducts();
  extraProducts.push(product);
  localStorage.setItem(EXTRA_PRODUCTS_KEY, JSON.stringify(extraProducts));
  return product;
}
