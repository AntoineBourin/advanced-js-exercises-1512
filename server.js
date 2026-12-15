// Serveur de développement des TP : fichiers statiques + une petite API REST en mémoire.
// Lancer : npm start  (http://localhost:3000)
// Options : PORT=4000 npm start · API_DELAY=0 (pas de latence) · npm run start:csp (active une CSP stricte)
// Vous n'avez pas besoin de modifier ce fichier.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
export const DEV_TOKEN = "dev-token";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function initialProducts() {
  return [
    { id: "p1", name: "Clavier mécanique", category: "informatique", price: 89.9, stock: 12 },
    { id: "p2", name: "Souris sans fil", category: "informatique", price: 29.9, stock: 0 },
    { id: "p3", name: "Écran 27 pouces", category: "informatique", price: 249, stock: 4 },
    { id: "p4", name: "Bureau assis-debout", category: "mobilier", price: 399, stock: 2 },
    { id: "p5", name: "Chaise ergonomique", category: "mobilier", price: 289, stock: 0 },
    { id: "p6", name: "Lampe de bureau", category: "deco", price: 39.9, stock: 15 },
    { id: "p7", name: "Casque audio", category: "informatique", price: 129, stock: 7 },
    { id: "p8", name: "Plante verte", category: "deco", price: 24.5, stock: 20 },
  ];
}

const REVIEWS = {
  p1: [
    { id: "r1", author: "Ada", rating: 5, comment: "Très agréable à utiliser au quotidien." },
    // Avis malveillant : une donnée saisie par un utilisateur, renvoyée telle quelle par l'API
    { id: "r2", author: "Mallory", rating: 1, comment: `Bof <img src="x" onerror="alert('XSS : votre session est volée')">` },
  ],
  p3: [{ id: "r3", author: "Alan", rating: 4, comment: "Belle image, pied un peu instable." }],
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function send(res, status, data, headers = {}) {
  const body = data === undefined ? "" : JSON.stringify(data);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...headers });
  res.end(body);
}

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return null;
  }
}

function validateProduct(input) {
  const fields = {};
  if (typeof input.name !== "string" || input.name.trim() === "") fields.name = "Le nom est obligatoire";
  if (typeof input.price !== "number" || !(input.price > 0)) fields.price = "Le prix doit être un nombre positif";
  if (!["informatique", "mobilier", "deco"].includes(input.category)) fields.category = "Catégorie inconnue";
  return fields;
}

export function createApp({ delay = Number(process.env.API_DELAY ?? 400), csp = process.env.CSP === "1" } = {}) {
  let products = initialProducts();
  let nextId = 9;

  async function api(req, res, url) {
    const parts = url.pathname.split("/").filter(Boolean); // ["api", "products", "p1", "reviews"]
    const wait = Number(url.searchParams.get("delay") ?? delay);
    await sleep(wait);

    if (url.searchParams.get("fail") === "1") return send(res, 500, { error: "Erreur interne du serveur (simulée)" });

    if (parts[1] === "slow") {
      await sleep(10_000);
      return send(res, 200, { ok: true });
    }

    if (parts[1] === "reset" && req.method === "POST") {
      products = initialProducts();
      nextId = 9;
      return send(res, 204);
    }

    if (parts[1] !== "products") return send(res, 404, { error: "Route inconnue" });

    // GET /api/products?q=&category=
    if (parts.length === 2 && req.method === "GET") {
      const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
      const category = url.searchParams.get("category");
      const result = products
        .filter((p) => !q || p.name.toLowerCase().includes(q))
        .filter((p) => !category || p.category === category);
      return send(res, 200, result);
    }

    // POST /api/products (authentifié)
    if (parts.length === 2 && req.method === "POST") {
      if (req.headers.authorization !== `Bearer ${DEV_TOKEN}`) {
        return send(res, 401, { error: "Authentification requise" }, { "WWW-Authenticate": "Bearer" });
      }
      const input = await readJson(req);
      if (input === null) return send(res, 400, { error: "JSON invalide" });
      const fields = validateProduct(input);
      if (Object.keys(fields).length > 0) return send(res, 400, { error: "Données invalides", fields });
      const product = {
        id: `p${nextId++}`,
        name: input.name.trim(),
        category: input.category,
        price: input.price,
        stock: Number.isInteger(input.stock) ? input.stock : 0,
      };
      products.push(product);
      return send(res, 201, product, { Location: `/api/products/${product.id}` });
    }

    const product = products.find((p) => p.id === parts[2]);
    if (!product) return send(res, 404, { error: `Produit introuvable : ${parts[2]}` });

    if (parts.length === 3 && req.method === "GET") return send(res, 200, product);
    if (parts.length === 4 && parts[3] === "reviews" && req.method === "GET") return send(res, 200, REVIEWS[product.id] ?? []);

    return send(res, 405, { error: "Méthode non autorisée" });
  }

  async function staticFile(req, res, url) {
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = normalize(join(ROOT, path));
    if (!file.startsWith(ROOT) || file.split(sep).includes("node_modules")) {
      res.writeHead(403).end("Interdit");
      return;
    }
    try {
      const content = await readFile(file);
      const headers = { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-store" };
      if (csp) headers["Content-Security-Policy"] = "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'";
      res.writeHead(200, headers).end(content);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Fichier introuvable");
    }
  }

  return createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    res.setHeader("X-Content-Type-Options", "nosniff");
    try {
      if (url.pathname.startsWith("/api/")) await api(req, res, url);
      else await staticFile(req, res, url);
    } catch (error) {
      console.error(error);
      if (!res.headersSent) send(res, 500, { error: "Erreur interne du serveur" });
    }
  });
}

// Lancement direct : node server.js
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 3000);
  const csp = process.env.CSP === "1";
  createApp({ csp }).listen(port, () => {
    console.log(`Serveur prêt : http://localhost:${port}${csp ? " (CSP activée)" : ""}`);
    console.log("API : GET /api/products, GET /api/products/:id, GET /api/products/:id/reviews, POST /api/products");
  });
}
