// Point d'entrée de la page : relie l'API, l'état et la vue.
import { createProduct, getReviews, getProducts, HttpError } from "./api.js";
import { renderCount, renderProducts } from "./catalog-view.js";
import { setupAddToCart, setupProductForm, setupSearch } from "./interactions.js";
import { renderReviews } from "./reviews-view.js";
import { expireSession, getToken } from "./session.js";

const elements = {
  search: document.querySelector("#search"),
  list: document.querySelector("#product-list"),
  count: document.querySelector("#product-count"),
  status: document.querySelector("#status"),
  cartCount: document.querySelector("#cart-count"),
  form: document.querySelector("#product-form"),
  reviews: document.querySelector("#reviews"),
};

const state = {
  products: [],
  cart: new Map(),
};

function render() {
  renderProducts(elements.list, state.products);
  renderCount(elements.count, state.products.length);
  elements.cartCount.textContent = [...state.cart.values()].reduce((sum, quantity) => sum + quantity, 0);
}

function showStatus(message, { error = false } = {}) {
  elements.status.textContent = message;
  elements.status.classList.toggle("error", error);
  elements.status.hidden = false;
}

function hideStatus() {
  elements.status.hidden = true;
}

/**
 * TP 4, partie 2 : charger le catalogue depuis l'API (à compléter).
 * - pendant la requête : afficher « Chargement… » (showStatus) ;
 * - succès : mémoriser les produits dans state.products, appeler render() et masquer le statut ;
 * - échec : afficher « Impossible de charger le catalogue : <message de l'erreur> » en mode erreur.
 *   La liste déjà affichée reste en place.
 * Bonus : quand l'utilisateur tape vite, une ancienne réponse peut arriver APRÈS la plus récente
 * et écraser les bons résultats. Annulez la requête précédente avec un AbortController.
 */
async function loadCatalog(query = "") {
  // À compléter
}

// Recherche côté serveur
setupSearch(elements.search, (query) => loadCatalog(query));

setupAddToCart(elements.list, (productId) => {
  state.cart.set(productId, (state.cart.get(productId) ?? 0) + 1);
  render();
});

// Avis clients : délégation sur la liste
elements.list.addEventListener("click", async (event) => {
  const button = event.target.closest(".show-reviews");
  if (!button) return;
  const product = state.products.find((p) => p.id === button.closest(".product-card").dataset.id);
  try {
    const reviews = await getReviews(product.id);
    renderReviews(elements.reviews, product, reviews);
    elements.reviews.hidden = false;
  } catch (error) {
    showStatus(`Impossible de charger les avis : ${error.message}`, { error: true });
  }
});

setupProductForm(elements.form, async (product) => {
  try {
    const created = await createProduct(product, getToken());
    state.products = [...state.products, created];
    render();
    showStatus(`Produit « ${created.name} » créé`);
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) {
      showStatus("Votre session a expiré : reconnectez-vous", { error: true });
    } else {
      showStatus(`Création impossible : ${error.message}`, { error: true });
    }
  }
});

document.querySelector("#expire-session").addEventListener("click", () => {
  expireSession();
  showStatus("Session expirée (simulation) : la prochaine création de produit renverra 401");
});

loadCatalog();
