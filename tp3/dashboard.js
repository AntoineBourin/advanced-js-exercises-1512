// TP 3, partie 2 : charger le tableau de bord d'un client
import { todo } from "../lib/todo.js";
import { getCurrentUser, getNotifications, getOrders, getRecommendations, sendEmail } from "./services.js";

/**
 * 1. Charge l'utilisateur connecté, puis ses commandes et ses notifications.
 *    Renvoie { user, orders, notifications }.
 *    Contrainte : l'écran doit s'afficher le plus vite possible (chaque service prend 100 ms).
 */
export async function loadDashboard() {
  todo();
}

/**
 * 2. Charge les widgets de la page d'accueil pour un utilisateur.
 *    Un widget en panne ne doit pas empêcher l'affichage des autres :
 *    renvoie { orders, notifications, recommendations, errors }
 *    où un widget en échec vaut null et `errors` liste le nom des widgets en échec.
 */
export async function loadWidgets(userId) {
  todo();
}

/**
 * 3. Bug remonté par l'équipe : « la fonction renvoie 0 alors que les e-mails partent bien ».
 *    Corrigez-la : elle doit renvoyer le nombre d'e-mails envoyés, une fois TOUS envoyés.
 */
export async function sendReminders(users) {
  let count = 0;
  users.forEach(async (user) => {
    await sendEmail(user.email);
    count++;
  });
  return count;
}
