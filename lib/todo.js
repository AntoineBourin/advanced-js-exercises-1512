// Utilisé dans les fichiers de départ pour signaler le code à écrire
export class TodoError extends Error {
  constructor() {
    super("À implémenter");
    this.name = "TodoError";
  }
}

export function todo() {
  throw new TodoError();
}

const warned = new Set();

/**
 * Exécute `run()`. Tant que la fonction appelée n'est pas encore écrite (elle lève
 * « À implémenter »), renvoie `fallback` et le signale une seule fois dans la console :
 * le reste de la page continue de fonctionner. Les autres erreurs ne sont pas masquées.
 */
export function whenImplemented(name, run, fallback) {
  try {
    return run();
  } catch (error) {
    if (!(error instanceof TodoError)) throw error;
    if (!warned.has(name)) {
      warned.add(name);
      console.warn(`${name} : à implémenter`);
    }
    return fallback;
  }
}
