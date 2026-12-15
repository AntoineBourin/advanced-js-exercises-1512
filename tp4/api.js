// TP 4, partie 1 : le client de l'API
import { todo } from "../lib/todo.js";

// Adresse de l'API : la page courante dans le navigateur, modifiable par les tests
export const config = {
  baseUrl: globalThis.location?.origin ?? "http://localhost:3000",
  timeout: 5000,
};

// Erreur HTTP (fourni) : status = code HTTP, details = corps JSON de la réponse
export class HttpError extends Error {
  constructor(status, message, details = {}) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

/**
 * Fonction centrale : tous les appels à l'API passent par elle.
 * - URL : config.baseUrl + path ;
 * - options : method (GET par défaut), body (objet à envoyer en JSON), token, timeout (config.timeout par défaut) ;
 * - body : envoyé en JSON avec l'en-tête Content-Type adapté ;
 * - token : envoyé dans l'en-tête Authorization: Bearer <token> ;
 * - délai dépassé : la requête est annulée (AbortSignal.timeout) ;
 * - réponse en erreur (4xx, 5xx) : rejette avec une HttpError(status, message du serveur, corps JSON) ;
 * - réponse 204 : renvoie null ; sinon : renvoie le corps JSON.
 */
export async function request(path, { method = "GET", body, token, timeout = config.timeout } = {}) {
  todo();
}

/**
 * GET /api/products, avec les paramètres de recherche facultatifs q et category.
 * Exemple : getProducts({ query: "écran", category: "informatique" })
 *           → /api/products?q=%C3%A9cran&category=informatique
 */
export function getProducts({ query = "", category = "" } = {}) {
  todo();
}

/** GET /api/products/:id */
export function getProduct(id) {
  todo();
}

/** GET /api/products/:id/reviews */
export function getReviews(productId) {
  todo();
}

/** POST /api/products (authentifié) : renvoie le produit créé */
export function createProduct(product, token) {
  todo();
}
