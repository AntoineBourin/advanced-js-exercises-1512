// Tests du TP 4, partie 1 : npm run test:tp4 (ne pas modifier)
// Les tests démarrent leur propre serveur d'API sur un port libre.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createApp } from "../server.js";
import { config, createProduct, getProduct, getProducts, getReviews, HttpError, request } from "./api.js";

let server;
before(async () => {
  server = createApp({ delay: 0 });
  await new Promise((resolve) => server.listen(0, resolve));
  config.baseUrl = `http://localhost:${server.address().port}`;
});
after(() => {
  server.closeAllConnections();
  server.close();
});

const ids = (products) => products.map((p) => p.id);

test("getProducts renvoie tout le catalogue", async () => {
  const products = await getProducts();
  assert.equal(products.length, 8);
  assert.equal(products[0].name, "Clavier mécanique");
});

test("getProducts transmet la recherche (y compris les caractères accentués)", async () => {
  assert.deepEqual(ids(await getProducts({ query: "clavier" })), ["p1"]);
  assert.deepEqual(ids(await getProducts({ query: "écran" })), ["p3"]);
});

test("getProducts filtre par catégorie", async () => {
  assert.deepEqual(ids(await getProducts({ category: "deco" })), ["p6", "p8"]);
  assert.deepEqual(ids(await getProducts({ query: "a", category: "mobilier" })), ["p4", "p5"]);
});

test("getProduct renvoie un produit", async () => {
  const product = await getProduct("p3");
  assert.equal(product.name, "Écran 27 pouces");
});

test("une réponse 404 est rejetée avec une HttpError (fetch ne le fait pas tout seul)", async () => {
  await assert.rejects(getProduct("p99"), (error) => {
    assert.ok(error instanceof HttpError, "Une HttpError est attendue");
    assert.equal(error.status, 404);
    assert.equal(error.message, "Produit introuvable : p99");
    return true;
  });
});

test("une erreur serveur 500 est rejetée avec une HttpError", async () => {
  await assert.rejects(request("/api/products?fail=1"), { name: "HttpError", status: 500 });
});

test("getReviews renvoie les avis d'un produit", async () => {
  const reviews = await getReviews("p1");
  assert.equal(reviews.length, 2);
  assert.deepEqual(await getReviews("p2"), []);
});

test("createProduct sans token : 401", async () => {
  await assert.rejects(createProduct({ name: "Webcam", category: "informatique", price: 49.9 }), { name: "HttpError", status: 401 });
});

test("createProduct avec des données invalides : 400 avec le détail des champs", async () => {
  await assert.rejects(createProduct({ name: "", category: "informatique", price: -1 }, "dev-token"), (error) => {
    assert.equal(error.status, 400);
    assert.deepEqual(Object.keys(error.details.fields).sort(), ["name", "price"]);
    return true;
  });
});

test("createProduct envoie le produit en JSON, avec le token", async () => {
  const created = await createProduct({ name: "Webcam HD", category: "informatique", price: 49.9, stock: 3 }, "dev-token");
  assert.equal(created.id, "p9");
  assert.equal(created.name, "Webcam HD");
  assert.equal((await getProducts()).length, 9);
});

test("une requête trop longue est annulée", async () => {
  const start = performance.now();
  await assert.rejects(request("/api/slow", { timeout: 200 }), (error) => {
    assert.ok(["TimeoutError", "AbortError"].includes(error.name), `Erreur reçue : ${error.name}`);
    return true;
  });
  assert.ok(performance.now() - start < 2000);
});
