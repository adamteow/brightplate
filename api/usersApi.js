// js/api/usersApi.js (loaded via <script type="module">)
const USERS_URL = "./data/users.json";
const EXTRA_USERS_KEY = "bp_extra_users_v1";

function readExtraUsers() {
  try {
    const raw = localStorage.getItem(EXTRA_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function fetchUsers() {
  const res = await fetch(USERS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${USERS_URL} (${res.status})`);
  }
  const baseUsers = await res.json();
  const extraUsers = readExtraUsers();
  const baseIds = new Set(baseUsers.map((u) => String(u.id)));
  const uniqueExtra = extraUsers.filter((u) => !baseIds.has(String(u.id)));
  return [...baseUsers, ...uniqueExtra];
}

// Swap this body to fetch("/api/users", { method: "POST", ... }) in Spring Boot
export async function addUser(newUser) {
  const existing = await fetchUsers();
  const maxId = existing.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0);

  const user = {
    id: newUser.id ?? maxId + 1,
    name: String(newUser.name || "").trim(),
    email: String(newUser.email || "").trim(),
    phone: String(newUser.phone || "").trim(),
    password_hash: newUser.password_hash || "",
    job_title: newUser.job_title ?? null,
    company_name: newUser.company_name ?? null,
    uen: newUser.uen ?? null,
    company_logo: newUser.company_logo ?? null,
    company_description: newUser.company_description ?? null,
    role: newUser.role || "customer",
    industry: newUser.industry ?? null,
    address: newUser.address || "",
    billing_address: newUser.billing_address || newUser.address || "",
    delivery_address: newUser.delivery_address || newUser.address || "",
    halal_certified: Boolean(newUser.halal_certified),
    service_areas: newUser.service_areas ?? null,
    rating: newUser.rating ?? null,
    account_status: newUser.account_status || "ACTIVE",
  };

  const extraUsers = readExtraUsers();
  extraUsers.push(user);
  localStorage.setItem(EXTRA_USERS_KEY, JSON.stringify(extraUsers));
  return user;
}
