// TP 3, partie 1 : des utilitaires asynchrones réutilisables
import { todo } from "../lib/todo.js";
import { storage } from "./legacy-storage.js";

export class TimeoutError extends Error {
  constructor(ms) {
    super(`Délai dépassé (${ms} ms)`);
    this.name = "TimeoutError";
  }
}

/**
 * 1. Version « promesse » de storage.get (SDK à callbacks) :
 *    résout avec la valeur, ou rejette avec l'erreur du SDK.
 *    Exemple : const theme = await getItem("theme");
 */
export function getItem(key) {
  todo();
}

/**
 * 2. Promesse résolue après `ms` millisecondes.
 *    Exemple : await wait(500);
 */
export function wait(ms) {
  todo();
}

/**
 * 3. Rejette avec une TimeoutError si `promise` n'est pas terminée au bout de `ms` millisecondes ;
 *    sinon, se comporte exactement comme `promise` (même valeur ou même erreur).
 */
export function withTimeout(promise, ms) {
  todo();
}

/**
 * 4. Appelle fn() ; en cas d'échec, attend `delay` ms puis réessaie,
 *    jusqu'à `retries` nouvelles tentatives. Si tout échoue : rejette avec la dernière erreur.
 *    Exemple : const user = await retry(() => fetchUser(1), { retries: 2 });
 */
export async function retry(fn, { retries = 3, delay = 100 } = {}) {
  todo();
}
