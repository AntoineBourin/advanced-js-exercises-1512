// Mini lanceur de tests pour le navigateur (ne pas modifier).
// Utilisation dans une page de test :
//   import { test, assert, run } from "../lib/test-runner.js";
//   test("description", async () => { assert.equal(1 + 1, 2); });
//   run();

const tests = [];

export function test(name, fn) {
  tests.push({ name, fn });
}

function fail(message) {
  throw new Error(message);
}

const show = (value) => (typeof value === "string" ? `"${value}"` : JSON.stringify(value));

export const assert = {
  ok(value, message = `Valeur attendue « truthy », reçu ${show(value)}`) {
    if (!value) fail(message);
  },
  equal(actual, expected, message) {
    if (!Object.is(actual, expected)) fail(message ?? `Attendu ${show(expected)}, reçu ${show(actual)}`);
  },
  deepEqual(actual, expected, message) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) fail(message ?? `Attendu ${show(expected)}, reçu ${show(actual)}`);
  },
  match(actual, regexp, message) {
    if (!regexp.test(String(actual))) fail(message ?? `${show(actual)} ne correspond pas à ${regexp}`);
  },
};

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function run() {
  const report = document.createElement("section");
  report.id = "test-report";
  const heading = document.createElement("h2");
  heading.textContent = "Résultats des tests";
  report.append(heading);
  const list = document.createElement("ul");
  report.append(list);
  document.body.prepend(report);

  let passed = 0;
  let failed = 0;
  let todo = 0;
  for (const { name, fn } of tests) {
    const item = document.createElement("li");
    try {
      await fn();
      passed++;
      item.className = "pass";
      item.textContent = `✔ ${name}`;
    } catch (error) {
      if (name.startsWith("Bonus")) {
        // Un bonus non terminé n'est pas un échec
        todo++;
        item.className = "todo";
        item.textContent = error.message === "À implémenter" ? `○ ${name} (non commencé)` : `○ ${name} : ${error.message}`;
      } else {
        failed++;
        item.className = "fail";
        item.textContent = `✘ ${name} : ${error.message}`;
        console.error(name, error);
      }
    }
    list.append(item);
  }

  const summary = document.createElement("p");
  summary.className = failed ? "fail" : "pass";
  summary.textContent = `${passed} réussi(s), ${failed} en échec${todo ? `, ${todo} bonus à faire` : ""}`;
  report.append(summary);
  document.title = `${failed ? "✘" : "✔"} ${passed}/${passed + failed}`;
  window.testResults = { passed, failed, todo };
}

const style = document.createElement("style");
style.textContent = `
  #test-report { font: 15px/1.5 system-ui, sans-serif; margin: 0 0 24px; padding: 12px 16px; border: 1px solid #ddd; border-radius: 8px; }
  #test-report h2 { margin: 0 0 8px; font-size: 18px; }
  #test-report ul { list-style: none; padding: 0; margin: 0; }
  #test-report .pass { color: #1a7f37; }
  #test-report .fail { color: #cf222e; }
  #test-report .todo { color: #6e7781; }
  #test-report p { font-weight: 600; margin: 8px 0 0; }
`;
document.head.append(style);
