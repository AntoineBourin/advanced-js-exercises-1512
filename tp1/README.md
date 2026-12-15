# TP 1 : Afficher le catalogue

Durée indicative : 30 min. Application : http://localhost:3000/tp1/ · Tests : http://localhost:3000/tp1/test.html

Le back-office doit afficher le catalogue des produits. La page HTML est prête : l'en-tête, la liste vide `<ul id="product-list">` et un `<template>` qui décrit une carte produit. Les données sont dans `products.js` ; elles viendront de l'API au TP 4.

Complétez `catalog-view.js` :

1. `createProductCard(product)` : crée la carte d'un produit en clonant le `<template id="product-template">`.
   - Nom, catégorie, prix formaté (`formatPrice`) et stock (`formatStock`), fournis dans `format.js`.
   - L'id du produit dans un attribut `data-id` : il servira à savoir sur quel produit l'utilisateur clique.
   - Produit en rupture : classe `is-out-of-stock` et bouton « Ajouter au panier » désactivé.
2. `renderProducts(listElement, products)` : affiche les cartes dans la liste.
   - Le contenu précédent est remplacé.
   - Une seule modification du DOM, quel que soit le nombre de produits (un test le vérifie).
   - Liste vide : un `<li class="empty">` « Aucun produit ne correspond à votre recherche ».
3. `renderCount(element, count)` : « Aucun produit », « 1 produit », « 8 produits ».

Points d'attention :

- Les noms de produits sont saisis par des utilisateurs du back-office : ils ne doivent **jamais** être interprétés comme du HTML.
- Ouvrez l'onglet Éléments des DevTools pour observer le DOM produit.
