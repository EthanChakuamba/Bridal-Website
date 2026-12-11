/**
 * Thin fetch wrapper used by every page.
 *  - Prefixes requests with /api (proxied to :4001 in dev, same origin in prod).
 *  - Attaches the admin Bearer token from localStorage when present.
 *  - Parses JSON and throws on non-2xx with the server's error message.
 */
const API_BASE = "/api";

function getToken() {
  return localStorage.getItem("boutique_admin_token");
}

async function request(path, { method = "GET", body, headers, auth = false } = {}) {
  const opts = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(headers || {}),
    },
  };
  if (auth) {
    const token = getToken();
    if (token) opts.headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) opts.body = JSON.stringify(body);

  const res = await fetch(`${API_BASE}${path}`, opts);
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message = (data && data.error) || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  // auth
  adminLogin: (username, password) =>
    request("/auth/login", { method: "POST", body: { username, password } }),
  adminMe: () => request("/auth/me", { auth: true }),

  // products
  listProducts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v != null))
    ).toString();
    return request(`/products${qs ? `?${qs}` : ""}`);
  },
  facets: (type) => request(`/products/facets${type ? `?type=${type}` : ""}`),
  getProduct: (id) => request(`/products/${id}`),
  variantStock: (id, size, color) =>
    request(`/products/${id}/stock?size=${encodeURIComponent(size)}&color=${encodeURIComponent(color)}`),
  createProduct: (body) => request("/products", { method: "POST", body, auth: true }),
  updateProduct: (id, body) => request(`/products/${id}`, { method: "PUT", body, auth: true }),
  updateVariants: (id, body) => request(`/products/${id}/variants`, { method: "PUT", body, auth: true }),
  updateStock: (id, body) => request(`/products/${id}/stock`, { method: "PATCH", body, auth: true }),
  deleteProduct: (id) => request(`/products/${id}`, { method: "DELETE", auth: true }),

  // orders
  placeOrder: (body) => request("/orders", { method: "POST", body }),
  trackOrder: (orderNumber, email) =>
    request(`/orders/track?order_number=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`),
  listOrders: (status) => request(`/orders${status ? `?status=${status}` : ""}`, { auth: true }),
  getOrder: (id) => request(`/orders/${id}`, { auth: true }),
  updateOrderStatus: (id, status) =>
    request(`/orders/${id}/status`, { method: "PATCH", body: { status }, auth: true }),

  // appointments
  bookAppointment: (body) => request("/appointments", { method: "POST", body }),
  listAppointments: (status) =>
    request(`/appointments${status ? `?status=${status}` : ""}`, { auth: true }),
  updateAppointmentStatus: (id, status) =>
    request(`/appointments/${id}/status`, { method: "PATCH", body: { status }, auth: true }),

  // promos
  validatePromo: (code, subtotal) =>
    request("/promos/validate", { method: "POST", body: { code, subtotal } }),

  health: () => request("/health"),
};
