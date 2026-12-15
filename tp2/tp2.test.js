// Tests du TP 2 : ouvrir http://localhost:3000/tp2/test.html (ne pas modifier)
import { assert, run, sleep, test } from "../lib/test-runner.js";
import { renderProducts } from "./catalog-view.js";
import {
  filterProducts,
  readProductForm,
  setupAddToCart,
  setupProductForm,
  setupSearch,
  validateProduct,
} from "./interactions.js";
import { products } from "./products.js";

const form = document.querySelector("#product-form");
const field = (name) => form.elements.namedItem(name);
const errorFor = (name) => form.querySelector(`[data-error-for="${name}"]`);

// Chaque test reçoit des éléments neufs : les écouteurs des tests précédents ne gênent pas.
function freshElement(selector) {
  const current = document.querySelector(selector);
  const clone = current.cloneNode(true);
  current.replaceWith(clone);
  return clone;
}

function fillForm({ name = "", category = "informatique", price = "", stock = "0" }) {
  field("name").value = name;
  field("category").value = category;
  field("price").value = price;
  field("stock").value = stock;
}

function submit(formElement) {
  const event = new SubmitEvent("submit", { bubbles: true, cancelable: true });
  formElement.dispatchEvent(event);
  return event;
}

test("filterProducts ignore la casse et les espaces autour", () => {
  const result = filterProducts(products, "  CLAVIER ");
  assert.deepEqual(result.map((p) => p.id), ["p1"]);
  assert.deepEqual(filterProducts(products, "de").map((p) => p.id), ["p4", "p6"]);
});

test("filterProducts renvoie tous les produits quand la recherche est vide", () => {
  assert.equal(filterProducts(products, "").length, 8);
  assert.equal(filterProducts(products, "   ").length, 8);
});

test("setupSearch appelle onSearch une seule fois, après la fin de la frappe", async () => {
  const input = freshElement("#search");
  const calls = [];
  setupSearch(input, (value) => calls.push(value), { delay: 100 });
  for (const value of ["c", "cl", "cla"]) {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await sleep(20);
  }
  assert.equal(calls.length, 0, "onSearch ne doit pas être appelé pendant la frappe");
  await sleep(150);
  assert.deepEqual(calls, ["cla"]);
});

test("setupAddToCart : un clic sur le bouton transmet l'id du produit", () => {
  const list = freshElement("#product-list");
  const added = [];
  setupAddToCart(list, (id) => added.push(id));
  renderProducts(list, products.slice(0, 3));
  list.querySelector('[data-id="p3"] .add-to-cart').click();
  assert.deepEqual(added, ["p3"]);
});

test("setupAddToCart ignore les clics en dehors du bouton", () => {
  const list = freshElement("#product-list");
  const added = [];
  setupAddToCart(list, (id) => added.push(id));
  renderProducts(list, products.slice(0, 3));
  list.querySelector('[data-id="p1"] .product-name').click();
  list.click();
  assert.deepEqual(added, []);
});

test("setupAddToCart fonctionne pour les cartes affichées plus tard (délégation)", () => {
  const list = freshElement("#product-list");
  const added = [];
  setupAddToCart(list, (id) => added.push(id));
  renderProducts(list, products.slice(0, 2));
  renderProducts(list, products.slice(5, 8));
  list.querySelector('[data-id="p7"] .add-to-cart').click();
  assert.deepEqual(added, ["p7"]);
});

test("readProductForm convertit les valeurs du formulaire", () => {
  fillForm({ name: "  Webcam HD ", category: "informatique", price: "49,90", stock: "3" });
  assert.deepEqual(readProductForm(form), { name: "Webcam HD", category: "informatique", price: 49.9, stock: 3 });
});

test("validateProduct renvoie les erreurs par champ", () => {
  assert.deepEqual(validateProduct({ name: "Webcam", category: "informatique", price: 49.9, stock: 0 }), {});
  const errors = validateProduct({ name: "", category: "informatique", price: Number.NaN, stock: 0 });
  assert.deepEqual(Object.keys(errors).sort(), ["name", "price"]);
  assert.ok("price" in validateProduct({ name: "Webcam", category: "deco", price: -5, stock: 0 }));
});

test("formulaire invalide : pas de rechargement, erreurs affichées, onSubmit non appelé", () => {
  const formElement = freshElement("#product-form");
  const submitted = [];
  setupProductForm(formElement, (product) => submitted.push(product));
  formElement.elements.namedItem("name").value = "";
  formElement.elements.namedItem("price").value = "abc";
  const event = submit(formElement);
  assert.ok(event.defaultPrevented, "La soumission doit être annulée (preventDefault)");
  assert.deepEqual(submitted, []);
  assert.ok(formElement.querySelector('[data-error-for="name"]').textContent.length > 0, "Message d'erreur attendu pour le nom");
  assert.ok(formElement.querySelector('[data-error-for="price"]').textContent.length > 0, "Message d'erreur attendu pour le prix");
  assert.equal(formElement.elements.namedItem("price").getAttribute("aria-invalid"), "true");
});

test("formulaire valide : onSubmit reçoit le produit, les erreurs sont effacées, le formulaire est vidé", () => {
  const formElement = freshElement("#product-form");
  const submitted = [];
  setupProductForm(formElement, (product) => submitted.push(product));
  submit(formElement); // d'abord une soumission invalide
  formElement.elements.namedItem("name").value = "Webcam HD";
  formElement.elements.namedItem("category").value = "informatique";
  formElement.elements.namedItem("price").value = "49,90";
  formElement.elements.namedItem("stock").value = "3";
  const event = submit(formElement);
  assert.ok(event.defaultPrevented);
  assert.deepEqual(submitted, [{ name: "Webcam HD", category: "informatique", price: 49.9, stock: 3 }]);
  assert.equal(formElement.querySelector('[data-error-for="name"]').textContent, "");
  assert.equal(formElement.elements.namedItem("name").hasAttribute("aria-invalid"), false);
  assert.equal(formElement.elements.namedItem("name").value, "", "Le formulaire doit être vidé");
});

test("Bonus : chaque setup renvoie une fonction qui retire ses écouteurs", async () => {
  const input = freshElement("#search");
  const list = freshElement("#product-list");
  const formElement = freshElement("#product-form");
  const calls = [];
  const cleanups = [
    setupSearch(input, () => calls.push("search"), { delay: 10 }),
    setupAddToCart(list, () => calls.push("add")),
    setupProductForm(formElement, () => calls.push("submit")),
  ];
  assert.ok(cleanups.every((cleanup) => typeof cleanup === "function"), "Chaque setup doit renvoyer une fonction");
  cleanups.forEach((cleanup) => cleanup());
  input.dispatchEvent(new Event("input"));
  renderProducts(list, products.slice(0, 1));
  list.querySelector(".add-to-cart").click();
  formElement.elements.namedItem("name").value = "Webcam";
  formElement.elements.namedItem("price").value = "10";
  submit(formElement);
  await sleep(30);
  assert.deepEqual(calls, []);
});

run();
