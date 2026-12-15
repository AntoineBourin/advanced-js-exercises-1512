// TP 2 : rendre le catalogue interactif
import { todo } from "../lib/todo.js";

/**
 * Filtre les produits dont le nom contient la recherche (sans tenir compte
 * de la casse ni des espaces autour). Recherche vide : tous les produits.
 */
export function filterProducts(products, query) {
  todo();
}

/**
 * Recherche « au fil de la frappe ».
 * Appelle onSearch(valeur du champ) quand l'utilisateur a arrêté de taper depuis `delay` ms
 * (une seule fois pour une rafale de frappes).
 */
export function setupSearch(input, onSearch, { delay = 250 } = {}) {
  todo();
}

/**
 * Bouton « Ajouter au panier » : appelle onAdd(id du produit).
 * Contrainte : un seul écouteur, posé sur la liste, qui doit aussi fonctionner
 * pour les cartes affichées plus tard (après une recherche, un ajout…).
 */
export function setupAddToCart(listElement, onAdd) {
  todo();
}

/**
 * Lit le formulaire et renvoie { name, category, price, stock }.
 * Les valeurs d'un formulaire sont toujours des chaînes :
 * - name sans espaces autour ;
 * - price en nombre, en acceptant la virgule française (« 49,90 » → 49.9) ;
 * - stock en nombre.
 */
export function readProductForm(form) {
  todo();
}

/**
 * Valide un produit et renvoie les erreurs par champ, par exemple
 * { name: "Le nom est obligatoire", price: "Le prix doit être un nombre positif" }.
 * Produit valide : objet vide {}.
 */
export function validateProduct(product) {
  todo();
}

/**
 * Soumission du formulaire « Nouveau produit », sans recharger la page :
 * - lire et valider les données (fonctions ci-dessus) ;
 * - erreurs : afficher chaque message dans l'élément [data-error-for="champ"]
 *   et ajouter aria-invalid="true" sur le champ concerné ;
 * - valide : effacer les erreurs, appeler onSubmit(produit) puis vider le formulaire.
 */
export function setupProductForm(form, onSubmit) {
  todo();
}
