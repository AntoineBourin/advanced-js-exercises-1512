# TP 4 : Brancher l'application sur l'API

Durée indicative : 50 min. Application : http://localhost:3000/tp4/

Le catalogue doit maintenant afficher les données du serveur. L'application est fournie (corrigés des TP 1 et 2) ; il manque le client de l'API et le chargement du catalogue. Et un audit de sécurité a signalé un problème.

## Partie 1 : le client de l'API (`api.js`), tests `npm run test:tp4`

Tous les appels HTTP de l'application passent par une seule fonction, `request` : c'est elle qui gère les en-têtes, le JSON, le délai maximum et les erreurs.

1. `request(path, { method, body, token, timeout })` : voir le commentaire du fichier. Points clés :
   - `fetch` ne rejette **pas** sur une réponse 404 ou 500 : à vous de transformer ces réponses en `HttpError` ;
   - le token d'authentification passe dans l'en-tête `Authorization: Bearer <token>` ;
   - une requête bloquée ne doit pas laisser l'écran en « Chargement… » indéfiniment.
2. `getProducts({ query, category })`, `getProduct(id)`, `getReviews(productId)` et `createProduct(product, token)` : une ligne ou presque chacune, grâce à `request`. Pour les paramètres d'URL, `URLSearchParams` gère l'encodage (accents, espaces…).

## Partie 2 : charger le catalogue (`app.js`)

Complétez `loadCatalog(query)` : état « Chargement… », affichage des produits, message d'erreur en cas d'échec.

Vérifiez dans l'application :

- la recherche interroge maintenant le serveur (onglet Réseau des DevTools) ;
- en passant le réseau en **Hors connexion** (onglet Réseau), une recherche affiche un message d'erreur clair ;
- la création d'un produit fonctionne, et renvoie une erreur 401 après « Simuler une session expirée ».

**Bonus** : tapez vite « clavier » dans la recherche. Une ancienne réponse peut arriver après la plus récente et écraser les bons résultats. Annulez la requête précédente avec un `AbortController` (il faudra ajouter une option `signal` à `request` et `getProducts`).

## Partie 3 : audit de sécurité (`reviews-view.js`), tests http://localhost:3000/tp4/test.html

Cliquez sur « Voir les avis » du clavier : un avis client exécute du code dans la page. Sur un vrai site, ce code pourrait lire les données de la page, agir au nom de l'utilisateur connecté ou l'envoyer vers une fausse page de connexion.

1. Expliquez la faille en une phrase.
2. Corrigez `renderReviews` : aucune donnée venant de l'API ne doit pouvoir créer d'élément HTML.
3. Pour aller plus loin : relancez le serveur avec `npm run start:csp` et revenez au code d'origine (avant correction). Que se passe-t-il, et que voit-on dans la console ?
