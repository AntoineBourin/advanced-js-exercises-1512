// Point d'entrée de la page (fourni) : affiche le catalogue au chargement.
// Un script type="module" s'exécute après l'analyse du HTML : le DOM est déjà prêt.
import { products } from "./products.js";
import { renderCount, renderProducts } from "./catalog-view.js";

renderProducts(document.querySelector("#product-list"), products);
renderCount(document.querySelector("#product-count"), products.length);
