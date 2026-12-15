// Vue du catalogue (corrigé du TP 1, fourni)
import { formatPrice, formatStock } from "./format.js";

const template = () => document.querySelector("#product-template");

export function createProductCard(product) {
  // content est un DocumentFragment : on clone le modèle, on ne le modifie jamais
  const card = template().content.firstElementChild.cloneNode(true);
  card.dataset.id = product.id;

  // textContent et pas innerHTML : une donnée n'est jamais interprétée comme du HTML
  card.querySelector(".product-name").textContent = product.name;
  card.querySelector(".product-category").textContent = product.category;
  card.querySelector(".product-price").textContent = formatPrice(product.price);
  card.querySelector(".product-stock").textContent = formatStock(product.stock);

  const outOfStock = product.stock === 0;
  card.classList.toggle("is-out-of-stock", outOfStock);
  card.querySelector(".add-to-cart").disabled = outOfStock;
  return card;
}

export function renderProducts(listElement, products) {
  if (products.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Aucun produit ne correspond à votre recherche";
    listElement.replaceChildren(empty);
    return;
  }
  // Les cartes sont construites hors du DOM, puis insérées en une seule opération.
  // Variante : const fragment = new DocumentFragment(); fragment.append(...); listElement.replaceChildren(fragment);
  listElement.replaceChildren(...products.map(createProductCard));
}

export function renderCount(element, count) {
  element.textContent = count === 0 ? "Aucun produit" : `${count} produit${count > 1 ? "s" : ""}`;
}
