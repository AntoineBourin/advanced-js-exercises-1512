// Interactions (corrigé du TP 2, fourni)
// Le bonus est inclus : chaque setup renvoie une fonction de nettoyage (AbortController).

export function filterProducts(products, query) {
  const search = query.trim().toLowerCase();
  if (search === "") return products;
  return products.filter((product) => product.name.toLowerCase().includes(search));
}

function debounce(fn, delay) {
  let timer;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

export function setupSearch(input, onSearch, { delay = 250 } = {}) {
  const controller = new AbortController();
  const search = debounce(onSearch, delay);
  input.addEventListener("input", () => search(input.value), { signal: controller.signal });
  return () => {
    search.cancel();
    controller.abort();
  };
}

export function setupAddToCart(listElement, onAdd) {
  const controller = new AbortController();
  // Délégation d'événements : un seul écouteur sur la liste, quel que soit le nombre de cartes
  listElement.addEventListener(
    "click",
    (event) => {
      const button = event.target.closest(".add-to-cart");
      if (!button || !listElement.contains(button)) return;
      const card = button.closest(".product-card");
      onAdd(card.dataset.id);
    },
    { signal: controller.signal },
  );
  return () => controller.abort();
}

export function readProductForm(form) {
  const data = new FormData(form);
  return {
    name: data.get("name").trim(),
    category: data.get("category"),
    price: Number(data.get("price").replace(",", ".")),
    stock: Number(data.get("stock")),
  };
}

export function validateProduct(product) {
  const errors = {};
  if (product.name === "") errors.name = "Le nom est obligatoire";
  if (!Number.isFinite(product.price) || product.price <= 0) errors.price = "Le prix doit être un nombre positif";
  return errors;
}

function showErrors(form, errors) {
  for (const element of form.querySelectorAll("[data-error-for]")) {
    const name = element.dataset.errorFor;
    const input = form.elements.namedItem(name);
    element.textContent = errors[name] ?? "";
    if (errors[name]) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }
}

export function setupProductForm(form, onSubmit) {
  const controller = new AbortController();
  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault(); // sinon le navigateur envoie le formulaire et recharge la page
      const product = readProductForm(form);
      const errors = validateProduct(product);
      showErrors(form, errors);
      if (Object.keys(errors).length > 0) {
        form.querySelector('[aria-invalid="true"]')?.focus();
        return;
      }
      onSubmit(product);
      form.reset();
    },
    { signal: controller.signal },
  );
  return () => controller.abort();
}
