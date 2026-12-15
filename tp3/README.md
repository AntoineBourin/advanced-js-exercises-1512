# TP 3 : Consommer des promesses

Durée indicative : 35 min. Tests : `npm run test:tp3` (ou `node --test --watch tp3/tp3.test.js`).

Ce TP se fait dans Node, sans navigateur. Les services distants sont simulés dans `services.js` (chaque appel prend 100 ms).

## Partie 1 : une boîte à outils asynchrone (`async-utils.js`)

Ces petites fonctions existent dans la plupart des projets (dossier `utils/`).

1. `getItem(key)` : le SDK de stockage d'un fournisseur (`legacy-storage.js`) n'a qu'une API à callbacks. Écrivez une version qui renvoie une promesse, pour pouvoir écrire `await getItem("theme")`.
2. `wait(ms)` : une promesse résolue après un délai.
3. `withTimeout(promise, ms)` : rejette avec une `TimeoutError` si la promesse est trop lente.
4. `retry(fn, { retries, delay })` : réessaie une opération qui échoue (réseau instable, service surchargé).

## Partie 2 : le tableau de bord (`dashboard.js`)

1. `loadDashboard()` : charge l'utilisateur connecté, puis ses commandes et ses notifications, **le plus vite possible**. Les tests mesurent le temps.
2. `loadWidgets(userId)` : la page d'accueil affiche 3 widgets. Le service de recommandations est en panne : les autres widgets doivent quand même s'afficher.
3. `sendReminders(users)` : bug remonté par l'équipe, « la fonction renvoie 0 alors que les e-mails partent bien ». Trouvez la cause et corrigez.

Indices : `new Promise`, `Promise.all`, `Promise.allSettled`, `Promise.race`, `try` / `catch` avec `await`.
