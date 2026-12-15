// Application « Catalogue » : tout le code dans un seul fichier, chargé comme un script classique.
// Toutes les fonctions et variables ci-dessous sont GLOBALES (visibles depuis window et la console).
// TP 5 : découper ce fichier en modules ES (voir le README).

// ---------------------------------------------------------------- Formatage
const priceFormatter = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

function formatPrice(price) {
  return priceFormatter.format(price);
}

function formatStock(stock) {
  return stock > 0 ? `En stock (${stock})` : "Rupture de stock";
}

// ---------------------------------------------------------------- Client de l'API
const API_TIMEOUT = 5000;

class HttpError extends Error {
  constructor(status, message, details = {}) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = "GET", body, token, signal } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const timeoutSignal = AbortSignal.timeout(API_TIMEOUT);
  const response = await fetch(path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal,
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new HttpError(response.status, data.error ?? `Erreur HTTP ${response.status}`, data);
  return data;
}

function getProducts({ query = "" } = {}, { signal } = {}) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  return request(`/api/products${params.size > 0 ? `?${params}` : ""}`, { signal });
}

function getReviews(productId) {
  return request(`/api/products/${encodeURIComponent(productId)}/reviews`);
}

function createProduct(product, token) {
  return request("/api/products", { method: "POST", body: product, token });
}

// ---------------------------------------------------------------- Session
let token = "dev-token";

function getToken() {
  return token;
}

function expireSession() {
  token = null;
  showStatus("Session expirée (simulation) : la prochaine création de produit renverra 401");
}

// ---------------------------------------------------------------- Panier
const cart = new Map(); // id du produit -> quantité

function addToCart(productId) {
  cart.set(productId, (cart.get(productId) ?? 0) + 1);
}

function getCartCount() {
  return [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
}

// ---------------------------------------------------------------- Vue : catalogue
function createProductCard(product) {
  const card = document.querySelector("#product-template").content.firstElementChild.cloneNode(true);
  card.dataset.id = product.id;
  card.querySelector(".product-name").textContent = product.name;
  card.querySelector(".product-category").textContent = product.category;
  card.querySelector(".product-price").textContent = formatPrice(product.price);
  card.querySelector(".product-stock").textContent = formatStock(product.stock);
  card.classList.toggle("is-out-of-stock", product.stock === 0);
  card.querySelector(".add-to-cart").disabled = product.stock === 0;
  return card;
}

function renderProducts(listElement, products) {
  if (products.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Aucun produit ne correspond à votre recherche";
    listElement.replaceChildren(empty);
    return;
  }
  listElement.replaceChildren(...products.map(createProductCard));
}

function renderCount(element, count) {
  element.textContent = count === 0 ? "Aucun produit" : `${count} produit${count > 1 ? "s" : ""}`;
}

// ---------------------------------------------------------------- Vue : avis
function renderReviews(container, product, reviews) {
  const title = document.createElement("h2");
  title.textContent = `Avis : ${product.name}`;
  if (reviews.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "Aucun avis pour ce produit";
    container.replaceChildren(title, empty);
    return;
  }
  const items = reviews.map((review) => {
    const block = document.createElement("div");
    block.className = "review";
    const author = document.createElement("p");
    author.className = "review-author";
    author.textContent = `${review.author} · ${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`;
    const comment = document.createElement("p");
    comment.className = "review-comment";
    comment.textContent = review.comment;
    block.append(author, comment);
    return block;
  });
  container.replaceChildren(title, ...items);
}

// ---------------------------------------------------------------- Interactions
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

function readProductForm(form) {
  const data = new FormData(form);
  return {
    name: data.get("name").trim(),
    category: data.get("category"),
    price: Number(data.get("price").replace(",", ".")),
    stock: Number(data.get("stock")),
  };
}

function validateProduct(product) {
  const errors = {};
  if (product.name === "") errors.name = "Le nom est obligatoire";
  if (!Number.isFinite(product.price) || product.price <= 0) errors.price = "Le prix doit être un nombre positif";
  return errors;
}

function showErrors(form, errors) {
  for (const element of form.querySelectorAll("[data-error-for]")) {
    const name = element.dataset.errorFor;
    const input = form.elements.namedItem(name);
    element.textContent = errors[name] ?? "";
    if (errors[name]) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }
}

// ---------------------------------------------------------------- Application
const elements = {
  search: document.querySelector("#search"),
  list: document.querySelector("#product-list"),
  count: document.querySelector("#product-count"),
  status: document.querySelector("#status"),
  cartCount: document.querySelector("#cart-count"),
  form: document.querySelector("#product-form"),
  reviews: document.querySelector("#reviews"),
};

let products = [];
let currentRequest;

function render() {
  renderProducts(elements.list, products);
  renderCount(elements.count, products.length);
  elements.cartCount.textContent = getCartCount();
}

function showStatus(message, { error = false } = {}) {
  elements.status.textContent = message;
  elements.status.classList.toggle("error", error);
  elements.status.hidden = false;
}

function hideStatus() {
  elements.status.hidden = true;
}

async function loadCatalog(query = "") {
  currentRequest?.abort();
  currentRequest = new AbortController();
  showStatus("Chargement…");
  try {
    products = await getProducts({ query }, { signal: currentRequest.signal });
    render();
    hideStatus();
  } catch (error) {
    if (error.name === "AbortError") return;
    showStatus(`Impossible de charger le catalogue : ${error.message}`, { error: true });
  }
}

elements.search.addEventListener(
  "input",
  debounce(() => loadCatalog(elements.search.value), 250),
);

elements.list.addEventListener("click", async (event) => {
  const card = event.target.closest(".product-card");
  if (!card) return;
  if (event.target.closest(".add-to-cart")) {
    addToCart(card.dataset.id);
    render();
  }
  if (event.target.closest(".show-reviews")) {
    const product = products.find((p) => p.id === card.dataset.id);
    try {
      renderReviews(elements.reviews, product, await getReviews(product.id));
      elements.reviews.hidden = false;
    } catch (error) {
      showStatus(`Impossible de charger les avis : ${error.message}`, { error: true });
    }
  }
});

elements.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const product = readProductForm(elements.form);
  const errors = validateProduct(product);
  showErrors(elements.form, errors);
  if (Object.keys(errors).length > 0) return;
  elements.form.reset();
  try {
    const created = await createProduct(product, getToken());
    products = [...products, created];
    render();
    showStatus(`Produit « ${created.name} » créé`);
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) showStatus("Votre session a expiré : reconnectez-vous", { error: true });
    else showStatus(`Création impossible : ${error.message}`, { error: true });
  }
});

loadCatalog();
