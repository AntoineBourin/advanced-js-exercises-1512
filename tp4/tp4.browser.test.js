// Tests du TP 4, partie 3 : ouvrir http://localhost:3000/tp4/test.html (ne pas modifier)
import { assert, run, sleep, test } from "../lib/test-runner.js";
import { renderReviews } from "./reviews-view.js";

const container = document.querySelector("#reviews");
const keyboard = { id: "p1", name: "Clavier mécanique" };
const malicious = `Bof <img src="x" onerror="window.hacked = true">`;
const reviews = [
  { id: "r1", author: "Ada", rating: 5, comment: "Très agréable à utiliser au quotidien." },
  { id: "r2", author: "Mallory", rating: 1, comment: malicious },
];

test("affiche le titre et un bloc .review par avis", () => {
  renderReviews(container, keyboard, reviews);
  assert.equal(container.querySelector("h2").textContent, "Avis : Clavier mécanique");
  assert.equal(container.querySelectorAll(".review").length, 2);
  assert.equal(container.querySelector(".review-author").textContent, "Ada · ★★★★★");
});

test("un commentaire contenant du HTML est affiché tel quel, comme du texte", () => {
  renderReviews(container, keyboard, reviews);
  const comments = container.querySelectorAll(".review-comment");
  assert.equal(comments[1].textContent, malicious);
});

test("aucun élément ni attribut n'est injecté par un avis malveillant", async () => {
  window.hacked = false;
  renderReviews(container, keyboard, reviews);
  await sleep(50);
  assert.equal(container.querySelector("img"), null, "Un <img> a été créé à partir des données");
  assert.equal(container.querySelector("[onerror]"), null);
  assert.equal(window.hacked, false, "Le script de l'attaquant s'est exécuté !");
});

test("le nom du produit et l'auteur sont aussi protégés", () => {
  renderReviews(container, { id: "p9", name: "<i>Promo</i>" }, [{ id: "r9", author: "<b>Eve</b>", rating: 3, comment: "ok" }]);
  assert.equal(container.querySelector("i"), null);
  assert.equal(container.querySelector("b"), null);
  assert.equal(container.querySelector("h2").textContent, "Avis : <i>Promo</i>");
});

test("affiche un message quand il n'y a aucun avis", () => {
  renderReviews(container, keyboard, []);
  assert.equal(container.querySelector("h2").textContent, "Avis : Clavier mécanique");
  assert.equal(container.querySelector(".empty").textContent, "Aucun avis pour ce produit");
});

test("un nouvel affichage remplace le précédent", () => {
  renderReviews(container, keyboard, reviews);
  renderReviews(container, keyboard, reviews.slice(0, 1));
  assert.equal(container.querySelectorAll(".review").length, 1);
  assert.equal(container.querySelectorAll("h2").length, 1);
});

run();
