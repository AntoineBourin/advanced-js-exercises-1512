// Tests du TP 1 : ouvrir http://localhost:3000/tp1/test.html (ne pas modifier)
import { assert, run, test } from "../lib/test-runner.js";
import { createProductCard, renderCount, renderProducts } from "./catalog-view.js";
import { formatPrice } from "./format.js";
import { products } from "./products.js";

const list = document.querySelector("#product-list");
const keyboard = products[0]; // en stock
const mouse = products[1]; // en rupture

test("createProductCard renvoie une carte <li class=\"product-card\"> avec data-id", () => {
  const card = createProductCard(keyboard);
  assert.ok(card instanceof HTMLLIElement, "La fonction doit renvoyer un élément <li>");
  assert.ok(card.classList.contains("product-card"));
  assert.equal(card.dataset.id, "p1");
});

test("la carte affiche le nom, la catégorie, le prix formaté et le stock", () => {
  const card = createProductCard(keyboard);
  assert.equal(card.querySelector(".product-name").textContent, "Clavier mécanique");
  assert.equal(card.querySelector(".product-category").textContent, "informatique");
  assert.equal(card.querySelector(".product-price").textContent, formatPrice(89.9));
  assert.equal(card.querySelector(".product-stock").textContent, "En stock (12)");
});

test("un produit en stock a un bouton actif", () => {
  const card = createProductCard(keyboard);
  assert.ok(!card.classList.contains("is-out-of-stock"));
  assert.equal(card.querySelector("button").disabled, false);
});

test("un produit en rupture est signalé et son bouton désactivé", () => {
  const card = createProductCard(mouse);
  assert.ok(card.classList.contains("is-out-of-stock"), "Classe is-out-of-stock attendue");
  assert.equal(card.querySelector("button").disabled, true);
  assert.equal(card.querySelector(".product-stock").textContent, "Rupture de stock");
});

test("chaque appel crée une nouvelle carte (le modèle n'est pas modifié)", () => {
  const a = createProductCard(keyboard);
  const b = createProductCard(mouse);
  assert.ok(a !== b);
  const template = document.querySelector("#product-template");
  assert.equal(template.content.querySelector(".product-name").textContent, "", "Le <template> ne doit pas être modifié");
});

test("un nom contenant du HTML est affiché comme du texte", () => {
  const card = createProductCard({ ...keyboard, name: "<b>Promo</b> clavier" });
  assert.equal(card.querySelector(".product-name").textContent, "<b>Promo</b> clavier");
  assert.equal(card.querySelector("b"), null, "Aucun élément <b> ne doit être créé");
});

test("renderProducts affiche une carte par produit, dans l'ordre", () => {
  renderProducts(list, products);
  const cards = list.querySelectorAll(".product-card");
  assert.equal(cards.length, 8);
  assert.deepEqual([...cards].map((card) => card.dataset.id), products.map((p) => p.id));
});

test("renderProducts remplace le contenu précédent", () => {
  renderProducts(list, products);
  renderProducts(list, products.slice(0, 3));
  assert.equal(list.children.length, 3);
});

test("renderProducts affiche un message quand la liste est vide", () => {
  renderProducts(list, []);
  assert.equal(list.children.length, 1);
  const empty = list.querySelector("li.empty");
  assert.ok(empty, "Un <li class=\"empty\"> est attendu");
  assert.equal(empty.textContent, "Aucun produit ne correspond à votre recherche");
});

test("renderProducts modifie le DOM en une seule opération", async () => {
  renderProducts(list, products.slice(0, 2));
  const records = [];
  const observer = new MutationObserver((mutations) => records.push(...mutations));
  observer.observe(list, { childList: true });
  renderProducts(list, products);
  await Promise.resolve();
  observer.disconnect();
  assert.ok(records.length > 0, "La liste n'a pas été modifiée");
  assert.ok(records.length <= 2, `${records.length} modifications de la liste : construisez les cartes hors du DOM puis insérez-les en une fois`);
});

test("renderCount gère le singulier, le pluriel et zéro", () => {
  const element = document.querySelector("#product-count");
  renderCount(element, 0);
  assert.equal(element.textContent, "Aucun produit");
  renderCount(element, 1);
  assert.equal(element.textContent, "1 produit");
  renderCount(element, 8);
  assert.equal(element.textContent, "8 produits");
});

run();
