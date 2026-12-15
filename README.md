# Travaux pratiques : JavaScript avancé, jour 2

Fil rouge de la journée : le **catalogue d'un back-office e-commerce**. On l'affiche avec le DOM, on le rend interactif, on le branche sur une API REST, on le sécurise, puis on le découpe en modules.

## Prérequis

- Node.js 20 ou plus récent (`node -v`)
- Un navigateur récent avec ses outils de développement (F12)
- Aucune dépendance à installer (sauf le bonus Vite du TP 5)

## Démarrer

```bash
npm start
```

Puis ouvrez http://localhost:3000 : la page d'accueil donne accès à chaque application, à ses tests et à l'API.

Le serveur (`server.js`, à ne pas modifier) sert les fichiers et une **API REST en mémoire** :

| Route | Rôle |
|---|---|
| `GET /api/products?q=&category=` | Liste des produits, avec recherche et filtre facultatifs |
| `GET /api/products/:id` | Un produit (404 s'il n'existe pas) |
| `GET /api/products/:id/reviews` | Les avis clients d'un produit |
| `POST /api/products` | Création d'un produit (en-tête `Authorization: Bearer dev-token` obligatoire) |

Chaque réponse arrive après 400 ms, pour voir les états de chargement. Les données sont réinitialisées au redémarrage du serveur.

## Organisation

| Dossier | Thème | Tests |
|---|---|---|
| `tp1/` | Afficher le catalogue (DOM) | http://localhost:3000/tp1/test.html |
| `tp2/` | Rendre le catalogue interactif (événements) | http://localhost:3000/tp2/test.html |
| `tp3/` | Consommer des promesses | `npm run test:tp3` |
| `tp4/` | Brancher l'application sur l'API (fetch, sécurité) | `npm run test:tp4` et http://localhost:3000/tp4/test.html |
| `tp5/` | Découper l'application en modules | `npm run test:tp5` |

Chaque TP repart d'une base qui contient le corrigé du précédent : un TP non terminé ne bloque pas le suivant.

## Méthode de travail

1. Lisez l'énoncé (`README.md` du dossier).
2. Complétez les fichiers indiqués : les fonctions à écrire lèvent l'erreur `À implémenter`.
3. Lancez les tests : ils sont rouges au départ et passent au vert un par un. Les tests navigateur se relancent en rechargeant la page.
4. **Ne modifiez pas les fichiers de test** : ils servent de spécification.
5. Vérifiez aussi le résultat dans l'application : c'est elle que verra l'utilisateur.

Essayez d'abord sans aide d'IA : l'objectif est de comprendre, pas seulement de faire passer les tests.
