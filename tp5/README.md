# TP 5 : Découper l'application en modules

Durée indicative : 35 min. Application : http://localhost:3000/tp5/ · Tests : `npm run test:tp5`

L'application complète tient dans un seul fichier, `app.js` (250 lignes), chargé comme un script classique : toutes ses fonctions et variables sont globales. L'équipe va grandir, il faut la découper en modules ES.

## Objectif

Créez cette arborescence, puis supprimez `app.js` :

```
tp5/
├── index.html              → charge uniquement src/main.js, en type="module"
└── src/
    ├── main.js             → point d'entrée : récupère les éléments, branche les événements
    ├── api.js              → HttpError, request, getProducts, getReviews, createProduct
    ├── session.js          → getToken, expireSession
    ├── cart.js             → addToCart, getCartCount
    ├── forms.js            → readProductForm, validateProduct, showErrors
    ├── format.js           → formatPrice, formatStock
    ├── utils.js            → debounce
    └── views/
        ├── catalog-view.js → createProductCard, renderProducts, renderCount
        └── reviews-view.js → renderReviews
```

## Règles

- Exports **nommés** uniquement ; chaque module importe explicitement ce dont il a besoin.
- Seul `main.js` touche à la page au chargement. Les autres modules ne font qu'exporter des fonctions : les tests les importent dans Node.
- Les dépendances vont dans un seul sens : `main.js` → vues, API, état. Un module de données (`session.js`, `cart.js`) n'importe jamais l'interface.
- Vérifiez à chaque étape que l'application fonctionne toujours (recherche, panier, avis, création, session expirée).

Pièges que vous allez rencontrer : un `onclick="…"` dans le HTML, une fonction de `session.js` qui appelle l'interface, et les chemins d'import (extension `.js` obligatoire dans le navigateur).

## Bonus

1. **Chargement à la demande** : la vue des avis n'est utile qu'au premier clic sur « Voir les avis ». Chargez-la avec `import()` (onglet Réseau : le fichier n'est téléchargé qu'à ce moment-là).
2. **Bundler** : mettez en place Vite (nécessite un accès à npm) :
   ```bash
   cd tp5
   npm init -y
   npm install --save-dev vite
   ```
   Créez `tp5/vite.config.js` pour rediriger les appels d'API vers le serveur des TP (qui doit rester lancé) :
   ```js
   export default {
     server: { proxy: { "/api": "http://localhost:3000" } },
   };
   ```
   Les styles sont chargés avec un chemin relatif hors du dossier (`../lib/styles.css`) : copiez `lib/styles.css` dans `tp5/` et corrigez le lien dans `index.html`.
   Lancez `npx vite`, puis `npx vite build` : observez le dossier `dist/` (nombre de fichiers, noms, taille, code minifié).
