# TP 2 : Rendre le catalogue interactif

Durée indicative : 40 min. Application : http://localhost:3000/tp2/ · Tests : http://localhost:3000/tp2/test.html

Le catalogue s'affiche (corrigé du TP 1 fourni). Il faut maintenant gérer les interactions de l'utilisateur. `app.js` est déjà écrit : il appelle vos fonctions et met à jour l'écran.

Complétez `interactions.js` :

1. **Recherche au fil de la frappe**
   - `filterProducts(products, query)` : recherche dans le nom, sans tenir compte de la casse ni des espaces autour.
   - `setupSearch(input, onSearch, { delay })` : appelle `onSearch(valeur)` quand l'utilisateur a **arrêté de taper** depuis `delay` ms. Sur une vraie application, on évite ainsi un calcul ou une requête à chaque touche.
2. **Ajout au panier**
   - `setupAddToCart(listElement, onAdd)` : un clic sur « Ajouter au panier » appelle `onAdd(id du produit)`.
   - Contrainte : **un seul écouteur**, posé sur la liste. Il doit fonctionner pour les cartes affichées plus tard (après une recherche, un ajout de produit…).
3. **Formulaire « Nouveau produit »**
   - `readProductForm(form)` : lit le formulaire (`FormData`) et renvoie `{ name, category, price, stock }`. Attention : un formulaire ne renvoie que des chaînes, et les utilisateurs français tapent « 49,90 ».
   - `validateProduct(product)` : renvoie les erreurs par champ (`{}` si tout est valide). Nom obligatoire, prix strictement positif.
   - `setupProductForm(form, onSubmit)` : à la soumission, **sans recharger la page**, affiche les erreurs (dans `[data-error-for="champ"]`, avec `aria-invalid="true"` sur le champ). Si tout est valide, appelle `onSubmit(produit)` et vide le formulaire.

**Bonus** : dans une application à plusieurs écrans (SPA), les écouteurs doivent être retirés quand on quitte l'écran. Faites renvoyer à chaque `setup…` une fonction qui retire ses écouteurs (indice : l'option `signal` d'`addEventListener`).
