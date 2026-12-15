// Affichage des avis clients d'un produit.
// TP 4, partie 3 : code existant à auditer avant la mise en production.

const stars = (rating) => "★".repeat(rating) + "☆".repeat(5 - rating);

export function renderReviews(container, product, reviews) {
  if (reviews.length === 0) {
    container.innerHTML = `<h2>Avis : ${product.name}</h2><p class="empty">Aucun avis pour ce produit</p>`;
    return;
  }
  container.innerHTML =
    `<h2>Avis : ${product.name}</h2>` +
    reviews
      .map(
        (review) => `
        <div class="review">
          <p class="review-author">${review.author} · ${stars(review.rating)}</p>
          <p class="review-comment">${review.comment}</p>
        </div>`,
      )
      .join("");
}
