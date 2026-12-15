// TP 1 : afficher le catalogue
import { todo } from "../lib/todo.js";
import { formatPrice, formatStock } from "./format.js";

/**
 * Crée la carte d'un produit à partir du <template id="product-template">.
 * - remplir le nom, la catégorie, le prix (formatPrice) et le stock (formatStock) ;
 * - stocker l'id du produit dans l'attribut data-id de la carte ;
 * - produit en rupture (stock 0) : classe "is-out-of-stock" et bouton désactivé.
 * Renvoie l'élément <li> (pas encore inséré dans la page).
 */
export function createProductCard(product) {
  todo();
}

/**
 * Affiche la liste des produits dans l'élément <ul> reçu.
 * - remplace le contenu précédent ;
 * - une seule modification du DOM visible, quel que soit le nombre de produits ;
 * - liste vide : un <li class="empty"> avec le texte « Aucun produit ne correspond à votre recherche ».
 */
export function renderProducts(listElement, products) {
  todo();
}

/**
 * Affiche le nombre de produits : « Aucun produit », « 1 produit », « 8 produits ».
 */
export function renderCount(element, count) {
  todo();
}
