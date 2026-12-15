// SDK de stockage « historique » d'un fournisseur : API à callbacks (fourni, ne pas modifier).
// Convention Node : le callback reçoit (erreur, résultat).
const data = new Map([
  ["theme", "dark"],
  ["language", "fr"],
]);

export const storage = {
  get(key, callback) {
    setTimeout(() => {
      if (!data.has(key)) callback(new Error(`Clé introuvable : ${key}`));
      else callback(null, data.get(key));
    }, 20);
  },
  set(key, value, callback) {
    setTimeout(() => {
      data.set(key, value);
      callback(null);
    }, 20);
  },
};
