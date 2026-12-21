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
      minusBtn.setAttribute("
