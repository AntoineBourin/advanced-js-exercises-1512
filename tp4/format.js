// Formatage pour l'affichage (fourni)
const priceFormatter = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export function formatPrice(price) {
  return priceFormatter.format(price);
}

export function formatStock(stock) {
  return stock > 0 ? `En stock (${stock})` : "Rupture de stock";
}
