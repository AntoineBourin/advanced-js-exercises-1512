// Tests du TP 3 : npm run test:tp3 (ne pas modifier)
import assert from "node:assert/strict";
import { test } from "node:test";
import { getItem, retry, TimeoutError, wait, withTimeout } from "./async-utils.js";
import { loadDashboard, loadWidgets, sendReminders } from "./dashboard.js";
import { calls, sent } from "./services.js";

const elapsed = async (fn) => {
  const start = performance.now();
  const result = await fn();
  return { result, ms: performance.now() - start };
};

test("getItem renvoie une promesse résolue avec la valeur", async () => {
  const promise = getItem("theme");
  assert.ok(promise instanceof Promise, "getItem doit renvoyer une promesse");
  assert.equal(await promise, "dark");
});

test("getItem rejette avec l'erreur du SDK", async () => {
  await assert.rejects(getItem("inconnue"), { message: "Clé introuvable : inconnue" });
});

test("wait attend le délai demandé", async () => {
  const { ms } = await elapsed(() => wait(80));
  assert.ok(ms >= 75, `wait(80) a duré ${Math.round(ms)} ms`);
});

test("withTimeout renvoie le résultat d'une promesse assez rapide", async () => {
  assert.equal(await withTimeout(wait(10).then(() => "ok"), 200), "ok");
});

test("withTimeout transmet l'erreur d'origine", async () => {
  await assert.rejects(withTimeout(Promise.reject(new Error("panne")), 200), { message: "panne" });
});

test("withTimeout rejette avec une TimeoutError si c'est trop long", async () => {
  const { ms } = await elapsed(() => assert.rejects(withTimeout(wait(1000), 50), TimeoutError));
  assert.ok(ms < 500, "Le rejet doit arriver dès la fin du délai");
});

test("retry réessaie jusqu'au succès", async () => {
  let attempts = 0;
  const flaky = async () => {
    attempts++;
    if (attempts < 3) throw new Error(`échec ${attempts}`);
    return "ok";
  };
  assert.equal(await retry(flaky, { retries: 3, delay: 10 }), "ok");
  assert.equal(attempts, 3);
});

test("retry rejette avec la dernière erreur quand tout échoue", async () => {
  let attempts = 0;
  const broken = async () => {
    attempts++;
    throw new Error(`échec ${attempts}`);
  };
  await assert.rejects(retry(broken, { retries: 2, delay: 10 }), { message: "échec 3" });
  assert.equal(attempts, 3, "1 essai + 2 nouvelles tentatives");
});

test("loadDashboard renvoie l'utilisateur, ses commandes et ses notifications", async () => {
  const { user, orders, notifications } = await loadDashboard();
  assert.equal(user.name, "Ada");
  assert.equal(orders.length, 2);
  assert.equal(notifications.length, 1);
});

test("loadDashboard lance en parallèle ce qui peut l'être", async () => {
  const { ms } = await elapsed(() => loadDashboard());
  assert.ok(ms < 280, `${Math.round(ms)} ms : commandes et notifications doivent être chargées en parallèle (≈ 200 ms attendues)`);
});

test("loadWidgets : un widget en panne n'empêche pas les autres", async () => {
  calls.length = 0;
  const { ms, result } = await elapsed(() => loadWidgets(1));
  assert.equal(result.orders.length, 2);
  assert.equal(result.notifications.length, 1);
  assert.equal(result.recommendations, null);
  assert.deepEqual(result.errors, ["recommendations"]);
  assert.ok(ms < 180, "Les 3 widgets doivent être chargés en parallèle");
  assert.deepEqual([...calls].sort(), ["notifications", "orders", "recommendations"]);
});

test("sendReminders attend tous les envois et renvoie leur nombre", async () => {
  sent.length = 0;
  const users = [{ email: "ada@example.com" }, { email: "alan@example.com" }, { email: "grace@example.com" }];
  const count = await sendReminders(users);
  assert.equal(count, 3);
  assert.equal(sent.length, 3, "Tous les e-mails doivent être envoyés quand la promesse est résolue");
});
