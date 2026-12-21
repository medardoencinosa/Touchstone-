const STORAGE_KEYS = {
  basket: "nsb_basket_v1",
  prefs: "nsb_prefs_v1"
};

const MENU_ITEMS = [
  { id: "sourdough", name: "Country Star Sourdough", category: "breads", price: 8.5 },
  { id: "multigrain", name: "Seeded Multigrain Loaf", category: "breads", price: 9.0 },
  { id: "baguette", name: "Traditional French Baguette", category: "breads", price: 4.5 },
  { id: "focaccia", name: "Rosemary Olive Oil Focaccia", category: "breads", price: 7.5 },
  { id: "croissant", name: "All-Butter Croissant", category: "pastries", price: 4.25 },
  { id: "pain-chocolat", name: "Dark Chocolate Pain au Chocolat", category: "pastries", price: 4.75 },
  { id: "cardamom-bun", name: "Cardamom Morning Bun", category: "pastries", price: 4.5 },
  { id: "berry-danish", name: "Seasonal Berry Danish", category: "pastries", price: 5.0 },
  { id: "cake-6", name: "6-Inch Round Layer Cake", category: "cakes", price: 38.0 },
  { id: "cake-9", name: "9-Inch Round Layer Cake", category: "cakes", price: 55.0 },
  { id: "pastry-box", name: "Commuter Pastry Box (10)", category: "cakes", price: 36.0 }
];

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}

function getBasketSummary(basket) {
  let count = 0;
  let total = 0;
  const lines = [];

  for (const item of MENU_ITEMS) {
    const qty = Number(basket[item.id] || 0);
    if (qty > 0) {
      count += qty;
      total += qty * item.price;
      lines.push(`${qty}x ${item.name}`);
    }
  }
  return { count, total, lines };
}

function renderBasketWidget(container, basket, onChange) {
  const { count, total, lines } = getBasketSummary(basket);
  container.innerHTML = "";

  const heading = document.createElement("h3");
  heading.textContent = `Pre-Order Basket (${count})`;

  const list = document.createElement("ul");
  if (lines.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No items added yet. Add items from the menu below.";
    list.appendChild(empty);
  } else {
    for (const item of MENU_ITEMS) {
      const qty = Number(basket[item.id] || 0);
      if (qty <= 0) continue;

      const li = document.createElement("li");
      li.textContent = `${item.name} (${formatMoney(item.price)}) `;

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.textContent = "-";
      minusBtn.addEventListener("click", () => onChange(item.id, qty - 1));

      const qtySpan = document.createElement("strong");
      qtySpan.textContent = ` ${qty} `;

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.textContent = "+";
      plusBtn.addEventListener("click", () => onChange(item.id, qty + 1));

      li.append(minusBtn, qtySpan, plusBtn);
      list.appendChild(li);
    }
  }

  const subtotal = document.createElement("p");
  subtotal.innerHTML = `<strong>Estimated Subtotal:</strong> ${formatMoney(total)}`;

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.textContent = "Clear Basket";
  clearBtn.addEventListener("click", () => onChange(null, 0));

  const goForm = document.createElement("a");
  goForm.href = "contact.html";
  goForm.textContent = "Continue to Pre-Order Form";

  container.append(heading, list, subtotal, clearBtn, " ", goForm);
}

function initProductsFeature() {
  const menuRoot = document.querySelector("[data-menu-interactive]");
  if (!menuRoot) return;

  let basket = loadJSON(STORAGE_KEYS.basket, {});
  let activeCategory = "all";

  const filterBar = document.createElement("div");
  const categories = [
    ["all", "All"],
    ["breads", "Breads"],
    ["pastries", "Pastries"],
    ["cakes", "Cakes & Boxes"]
  ];

  const basketBox = document.createElement("aside");
  const cardsWrap = document.createElement("div");

  function updateBasket(itemId, nextQty) {
    if (itemId === null) {
      basket = {};
    } else if (nextQty <= 0) {
      delete basket[itemId];
    } else {
      basket[itemId] = nextQty;
    }
    saveJSON(STORAGE_KEYS.basket, basket);
    renderBasketWidget(basketBox, basket, updateBasket);
  }

  function renderCards() {
    cardsWrap.innerHTML = "";
    const filtered = MENU_ITEMS.filter(
      (item) => activeCategory === "all" || item.category === activeCategory
    );

    for (const item of filtered) {
      const card = document.createElement("article");
      const title = document.createElement("h4");
      title.textContent = `${item.name} — ${formatMoney(item.price)}`;

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.textContent = "Add to Pre-Order";
      addBtn.addEventListener("click", () => {
        const current = Number(basket[item.id] || 0);
        updateBasket(item.id, current + 1);
      });

      card.append(title, addBtn);
      cardsWrap.appendChild(card);
    }
  }

  for (const [value, label] of categories) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.addEventListener("click", () => {
      activeCategory = value;
      renderCards();
    });
    filterBar.appendChild(btn);
  }

  menuRoot.append(filterBar, basketBox, cardsWrap);
  renderCards();
  renderBasketWidget(basketBox, basket, updateBasket);
}

function setFieldError(input, message) {
  let errorEl = input.parentElement.querySelector(`[data-error-for="${input.id}"]`);
  if (!errorEl) {
    errorEl = document.createElement("small");
    errorEl.setAttribute("data-error-for", input.id);
    errorEl.style.color = "#9b1c1c";
    errorEl.style.display = "block";
    input.insertAdjacentElement("afterend", errorEl);
  }
  errorEl.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateContactForm(form) {
  const nameInput = form.querySelector("#customer-name");
  const emailInput = form.querySelector("#customer-email");
  const typeSelect = form.querySelector("#request-type");
  const dateInput = form.querySelector("#pickup-date");
  const detailsInput = form.querySelector("#item-details");

  let valid = true;

  const nameVal = nameInput.value.trim();
  if (nameVal.length < 2) {
    setFieldError(nameInput, "Please enter your full name (at least 2 characters).");
    valid = false;
  } else {
    setFieldError(nameInput, "");
  }

  const emailVal = emailInput.value.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
  if (!emailOk) {
    setFieldError(emailInput, "Please enter a valid email address (for example, name@example.com).");
    valid = false;
  } else {
    setFieldError(emailInput, "");
  }

  if (!typeSelect.value) {
    setFieldError(typeSelect, "Please select a request type.");
    valid = false;
  } else {
    setFieldError(typeSelect, "");
  }

  if (!dateInput.value) {
    setFieldError(dateInput, "Please choose a preferred pickup date.");
    valid = false;
  } else {
    setFieldError(dateInput, "");
  }

  const detailsVal = detailsInput.value.trim();
  if (detailsVal.length < 5) {
    setFieldError(detailsInput, "Please include at least 5 characters describing your items or question.");
    valid = false;
  } else {
    setFieldError(detailsInput, "");
  }

  return valid;
}

function initContactForm() {
  const form = document.querySelector("form[action='#']");
  if (!form) return;

  form.setAttribute("novalidate", "true");

  const nameInput = form.querySelector("#customer-name");
  const emailInput = form.querySelector("#customer-email");
  const typeSelect = form.querySelector("#request-type");
  const detailsInput = form.querySelector("#item-details");

  const savedPrefs = loadJSON(STORAGE_KEYS.prefs, null);
  if (savedPrefs) {
    if (savedPrefs.name && !nameInput.value) nameInput.value = savedPrefs.name;
    if (savedPrefs.email && !emailInput.value) emailInput.value = savedPrefs.email;
    if (savedPrefs.requestType && !typeSelect.value) typeSelect.value = savedPrefs.requestType;
  }

  const basket = loadJSON(STORAGE_KEYS.basket, {});
  const summary = getBasketSummary(basket);
  if (summary.lines.length > 0 && !detailsInput.value.trim()) {
    detailsInput.value = `${summary.lines.join(", ")} (Est. ${formatMoney(summary.total)})`;
  }

  const statusBox = document.createElement("p");
  statusBox.setAttribute("role", "status");
  form.appendChild(statusBox);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateContactForm(form)) {
      statusBox.textContent = "Please fix the highlighted fields above before submitting.";
      return;
    }

    saveJSON(STORAGE_KEYS.prefs, {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      requestType: typeSelect.value
    });

    statusBox.textContent = "Pre-order details validated and saved locally. Your preferences will be remembered next time.";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initProductsFeature();
  initContactForm();
});
