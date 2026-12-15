// Point d'entrée de la page (fourni) : relie l'état de l'application, la vue et les interactions.
import { whenImplemented } from "../lib/todo.js";
import { products as initialProducts } from "./products.js";
import { renderCount, renderProducts } from "./catalog-view.js";
import {
  filterProducts,
  setupAddToCart,
  setupProductForm,
  setupSearch,
} from "./interactions.js";

const elements = {
  search: document.querySelector("#search"),
  list: document.querySelector("#product-list"),
  count: document.querySelector("#product-count"),
  cartCount: document.querySelector("#cart-count"),
  form: document.querySelector("#product-form"),
};

// L'état de l'écran : on le modifie, puis on réaffiche
const state = {
  products: initialProducts,
  query: "",
  cart: new Map(), // id du produit -> quantité
};

function render() {
  // Tant que filterProducts n'est pas écrite, on affiche tous les produits
  const visible = whenImplemented(
    "filterProducts",
    () => filterProducts(state.products, state.query),
    state.products,
  );
  renderProducts(elements.list, visible);
  renderCount(elements.count, visible.length);
  const cartSize = [...state.cart.values()].reduce(
    (sum, quantity) => sum + quantity,
    0,
  );
  elements.cartCount.textContent = cartSize;
}

// whenImplemented : une fonction pas encore écrite ne bloque pas le reste de la page
whenImplemented("setupSearch", () =>
  setupSearch(elements.search, (query) => {
    state.query = query;
    render();
  }),
);

whenImplemented("setupAddToCart", () =>
  setupAddToCart(elements.list, (productId) => {
    state.cart.set(productId, (state.cart.get(productId) ?? 0) + 1);
    render();
  }),
);

whenImplemented("setupProductForm", () =>
  setupProductForm(elements.form, (product) => {
    state.products = [...state.products, { ...product, id: crypto.randomUUID() }];
    render();
  }),
);

render();
