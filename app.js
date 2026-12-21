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
  { id: "cake-6-classic", name: "6-Inch Round Layer Cake (Classic)", category: "cakes", price: 38.0 },
  { id: "cake-6-custom", name: "6-Inch Round Layer Cake (Custom)", category: "cakes", price: 48.0 },
  { id: "cake-9-classic", name: "9-Inch Round Layer Cake (Classic)", category: "cakes", price: 55.0 },
  { id: "cake-9-custom", name: "9-Inch Round Layer Cake (Custom)", category: "cakes", price: 70.0 },
  { id: "pastry-box-classic", name: "Commuter Pastry Box (Classic)", category: "cakes", price: 36.0 },
  { id: "pastry-box-deluxe", name: "Commuter Pastry Box (Deluxe)", category: "cakes", price: 45.0 }
];

const MENU_BY_ID = Object.fromEntries(MENU_ITEMS.map((item) => [item.id, item]));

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

function renderBasketSummaryBar(container, basket, onClear) {
  const { count, total, lines } = getBasketSummary(basket);
  container.innerHTML = "";

  const title = document.createElement("strong");
  title.textContent = `Pre-Order Basket: ${count} item(s) — Estimated Total: ${formatMoney(total)}`;

  const detail = document.createElement("span");
  detail.textContent = lines.length ? ` (${lines.join(", ")})` : " (Use + / - on any item below)";

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.textContent = "Clear";
  clearBtn.addEventListener("click", onClear);

  const link = document.createElement("a");
  link.href = "contact.html";
  link.textContent = "Go to Pre-Order Form";

  container.append(title, detail, " ", clearBtn, " ", link);
}

function attachListControls(basket, onUpdateQty) {
  const rows = document.querySelectorAll("li[data-item-id]");

  rows.forEach((li) => {
    const itemId = li.getAttribute("data-item-id");
    if (!MENU_BY_ID[itemId]) return;

    let controls = li.querySelector(".nsb-qty-controls");
    if (!controls) {
      controls = document.createElement("span");
      controls.className = "nsb-qty-controls";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.textContent = "-";
      minusBtn.setAttribute("aria-label", `Decrease ${MENU_BY_ID[itemId].name}`);

      const qtyText = document.createElement("strong");
      qtyText.className = "nsb-qty-value";

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.textContent = "+";
      plusBtn.setAttribute("aria-label", `Increase ${MENU_BY_ID[itemId].name}`);

      minusBtn.addEventListener("click", () => {
        const current = Number(basket[itemId] || 0);
        onUpdateQty(itemId, current - 1);
      });

      plusBtn.addEventListener("click", () => {
        const current = Number(basket[itemId] || 0);
        onUpdateQty(itemId, current + 1);
      });

      controls.append(" ", minusBtn, " ", qtyText, " ", plusBtn);
      li.appendChild(controls);
    }

    const qtyValueEl = controls.querySelector(".nsb-qty-value");
    if (qtyValueEl) {
      qtyValueEl.textContent = String(Number(basket[itemId] || 0));
    }
  });
}

function initProductsFeature() {
  const summaryRoot = document.querySelector("[data-menu-interactive]");
  const hasListItems = document.querySelector("li[data-item-id]");
  if (!summaryRoot && !hasListItems) return;

  let basket = loadJSON(STORAGE_KEYS.basket, {});

  function syncUI() {
    saveJSON(STORAGE_KEYS.basket, basket);
    attachListControls(basket, (itemId, nextQty) => {
      if (nextQty <= 0) {
        delete basket[itemId];
      } else {
        basket[itemId] = nextQty;
      }
      syncUI();
    });

    if (summaryRoot) {
      renderBasketSummaryBar(summaryRoot, basket, () => {
        basket = {};
        syncUI();
      });
    }
  }

  syncUI();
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

  if (nameInput.value.trim().length < 2) {
    setFieldError(nameInput, "Please enter your full name (at least 2 characters).");
    valid = false;
  } else {
    setFieldError(nameInput, "");
  }

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim());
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

  if (detailsInput.value.trim().length < 5) {
    setFieldError(detailsInput, "Please include at least 5 characters describing your items or question.");
    valid = false;
  } else {
    setFieldError(detailsInput, "");
  }

  return valid;
}

function initContactForm() {
  const form = document.querySelector("form");
  if (!form || !form.querySelector("#customer-name")) return;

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

  const summaryBox = document.createElement("div");
  summaryBox.className = "nsb-order-summary";

  const summaryTitle = document.createElement("strong");
  summaryTitle.textContent = "Saved Basket Summary (Read-Only):";
  summaryBox.appendChild(summaryTitle);

  const summaryList = document.createElement("ul");
  if (summary.lines.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.textContent = "No items saved in basket yet.";
    summaryList.appendChild(emptyLi);
  } else {
    for (const line of summary.lines) {
      const li = document.createElement("li");
      li.textContent = line;
      summaryList.appendChild(li);
    }
  }

  const summaryTotal = document.createElement("p");
  summaryTotal.innerHTML = `<strong>Estimated Total:</strong> ${formatMoney(summary.total)}`;

  summaryBox.append(summaryList, summaryTotal);
  detailsInput.insertAdjacentElement("beforebegin", summaryBox);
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
