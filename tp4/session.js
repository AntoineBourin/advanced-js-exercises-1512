// Session de l'utilisateur (fourni).
// En production, le token est obtenu à la connexion. Ici, il est simplement gardé en mémoire :
// pas dans localStorage, qui est lisible par n'importe quel script de la page (voir la partie sécurité).
let token = "dev-token";

export function getToken() {
  return token;
}

export function expireSession() {
  token = null;
}
