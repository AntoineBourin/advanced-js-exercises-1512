// Services distants simulés (fourni, ne pas modifier) : chaque appel prend 100 ms.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const calls = []; // journal des appels, utilisé par les tests

async function remote(name, result, { fail = false } = {}) {
  calls.push(name);
  await sleep(100);
  if (fail) throw new Error(`Service ${name} indisponible`);
  return result;
}

export const getCurrentUser = () => remote("user", { id: 1, name: "Ada" });
export const getOrders = (userId) => remote("orders", [{ id: "o1", userId, total: 120 }, { id: "o6", userId, total: 119.7 }]);
export const getNotifications = (userId) => remote("notifications", [{ id: "n1", userId, text: "Commande expédiée" }]);
export const getRecommendations = () => remote("recommendations", [], { fail: true });

export const sent = []; // e-mails « envoyés »
export async function sendEmail(to) {
  await sleep(30);
  sent.push(to);
}
