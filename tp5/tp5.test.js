// Tests du TP 5 : npm run test:tp5 (ne pas modifier)
// Les modules sont importés dans Node : ils ne doivent toucher au DOM que dans leurs fonctions.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const dir = import.meta.dirname ?? new URL(".", import.meta.url).pathname;
const src = join(dir, "src");
const read = (file) => readFileSync(join(dir, file), "utf8");
const load = (file) => {
  assert.ok(existsSync(join(src, file)), `Fichier manquant : src/${file}`);
  return import(`./src/${file}`);
};

function sourceFiles(folder = src) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? sourceFiles(join(folder, entry.name)) : entry.name.endsWith(".js") ? [join(folder, entry.name)] : [],
  );
}

test("index.html charge src/main.js comme module, et plus app.js", () => {
  const html = read("index.html");
  assert.match(html, /<script[^>]*type="module"[^>]*src="\.?\/?src\/main\.js"|<script[^>]*src="\.?\/?src\/main\.js"[^>]*type="module"/, 'Attendu : <script type="module" src="./src/main.js">');
  assert.doesNotMatch(html, /src="\.?\/?app\.js"/, "index.html ne doit plus charger app.js");
});

test("plus de gestionnaire d'événement dans le HTML (onclick…)", () => {
  assert.doesNotMatch(read("index.html"), /\son[a-z]+="/, "Les fonctions d'un module ne sont pas globales : utilisez addEventListener dans main.js");
});

test("src/format.js exporte formatPrice et formatStock", async () => {
  const { formatPrice, formatStock } = await load("format.js");
  assert.equal(formatPrice(10), new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(10));
  assert.equal(formatStock(0), "Rupture de stock");
});

test("src/api.js exporte le client de l'API", async () => {
  const api = await load("api.js");
  for (const name of ["request", "getProducts", "getReviews", "createProduct"]) {
    assert.equal(typeof api[name], "function", `export manquant : ${name}`);
  }
  assert.equal(new api.HttpError(404, "Introuvable").status, 404);
});

test("src/session.js gère le token sans dépendre de l'interface", async () => {
  const { getToken, expireSession } = await load("session.js");
  assert.equal(getToken(), "dev-token");
  expireSession(); // ne doit pas appeler showStatus : l'affichage revient à main.js
  assert.equal(getToken(), null);
});

test("src/cart.js : l'état du module est partagé par tous ceux qui l'importent", async () => {
  const first = await load("cart.js");
  first.addToCart("p1");
  first.addToCart("p1");
  const second = await import("./src/cart.js");
  second.addToCart("p3");
  assert.equal(first.getCartCount(), 3, "Un module n'est évalué qu'une fois : même panier partout");
});

test("src/forms.js exporte la lecture et la validation du formulaire", async () => {
  const { readProductForm, validateProduct, showErrors } = await load("forms.js");
  assert.equal(typeof readProductForm, "function");
  assert.equal(typeof showErrors, "function");
  assert.deepEqual(validateProduct({ name: "Webcam", category: "deco", price: 10, stock: 0 }), {});
});

test("src/utils.js exporte debounce", async () => {
  const { debounce } = await load("utils.js");
  assert.equal(typeof debounce(() => {}, 10), "function");
});

test("les vues sont dans src/views/", async () => {
  const catalog = await load("views/catalog-view.js");
  for (const name of ["createProductCard", "renderProducts", "renderCount"]) {
    assert.equal(typeof catalog[name], "function", `export manquant : ${name}`);
  }
  const { renderReviews } = await load("views/reviews-view.js");
  assert.equal(typeof renderReviews, "function");
});

test("main.js est le point d'entrée : il importe les modules et n'exporte rien", () => {
  assert.ok(existsSync(join(src, "main.js")), "Fichier manquant : src/main.js");
  const main = readFileSync(join(src, "main.js"), "utf8");
  for (const module of ["./api.js", "./cart.js", "./forms.js", "./views/catalog-view.js"]) {
    assert.ok(main.includes(`"${module}"`) || main.includes(`'${module}'`), `main.js doit importer ${module}`);
  }
  assert.doesNotMatch(main, /^export /m);
});

test("aucun module ne crée de variable globale", () => {
  const files = sourceFiles();
  assert.ok(files.length >= 8, "Au moins 8 modules attendus dans src/");
  for (const file of files) {
    const code = readFileSync(file, "utf8");
    assert.doesNotMatch(code, /\bwindow\.\w+\s*=|globalThis\.\w+\s*=|^var\s/m, `${file} : pas de variable globale`);
  }
});

test("Bonus : la vue des avis est chargée à la demande (import dynamique)", (t) => {
  const main = existsSync(join(src, "main.js")) ? readFileSync(join(src, "main.js"), "utf8") : "";
  if (!/import\(\s*["']\.\/views\/reviews-view\.js["']\s*\)/.test(main)) {
    t.skip("bonus non réalisé");
    return;
  }
  assert.doesNotMatch(main, /^import .*reviews-view\.js/m, "Pas d'import statique en plus de l'import dynamique");
});
