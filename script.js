const defaultItems = [
  { id: 1, name: "Молоко", available: true, icon: "🥛", color: "var(--blue)" },
  { id: 2, name: "Яйца", available: true, icon: "🥚", color: "var(--orange)" },
  { id: 3, name: "Хлеб", available: false, icon: "🍞", color: "var(--purple)" },
  { id: 4, name: "Сливочное масло", available: true, icon: "🧈", color: "var(--soft-lime)" },
  { id: 5, name: "Помидоры", available: false, icon: "🍅", color: "var(--pink)" },
];

const itemTranslations = {
  ru: ["Молоко", "Яйца", "Хлеб", "Сливочное масло", "Помидоры"],
  en: ["Milk", "Eggs", "Bread", "Butter", "Tomatoes"],
  de: ["Milch", "Eier", "Brot", "Butter", "Tomaten"],
  uk: ["Молоко", "Яйця", "Хліб", "Вершкове масло", "Помідори"],
};

const copy = {
  ru: { title: "Запасы", eyebrow: "МОЙ ДОМ", all: "Все", available: "Есть дома", needed: "Купить", kitchen: "На кухне", shopping: "Список покупок", hasEverything: "Дома есть всё нужное", check: "Проверьте перед походом в магазин", buy: "Нужно купить", reminder: "Не забудьте перед походом в магазин", atHome: "Есть дома", toBuy: "Нужно купить", off: "Отметить, что закончился", on: "Отметить, что есть дома", newItem: "Новый предмет", close: "Закрыть", what: "Что добавить?", placeholder: "Например, оливковое масло", emoji: "Эмодзи", customEmoji: "Свой эмодзи", chooseEmoji: "Выбрать эмодзи", nowAvailable: "Сейчас есть дома", add: "Добавить", empty: "Здесь пока пусто", emptyHint: "Добавьте то, что обычно бывает дома.", settings: "Настройки", theme: "Оформление", accent: "Акцентный цвет", green: "Зелёный", blue: "Голубой", light: "Светлая", dark: "Тёмная", language: "Язык", delete: "Удалить", product: ["продукт", "продукта", "продуктов"] },
  en: { title: "Pantry", eyebrow: "MY HOME", all: "All", available: "At home", needed: "To buy", kitchen: "In the kitchen", shopping: "Shopping list", hasEverything: "Everything is at home", check: "Check before going to the store", buy: "To buy", reminder: "Don't forget before going shopping", atHome: "At home", toBuy: "To buy", off: "Mark as finished", on: "Mark as at home", newItem: "New item", close: "Close", what: "What would you like to add?", placeholder: "For example, olive oil", emoji: "Emoji", customEmoji: "Your emoji", chooseEmoji: "Choose emoji", nowAvailable: "Available at home", add: "Add item", empty: "Nothing here yet", emptyHint: "Add things you usually keep at home.", settings: "Settings", theme: "Appearance", accent: "Accent color", green: "Green", blue: "Blue", light: "Light", dark: "Dark", language: "Language", delete: "Delete", product: ["item", "items", "items"] },
  de: { title: "Vorräte", eyebrow: "MEIN ZUHAUSE", all: "Alle", available: "Zu Hause", needed: "Kaufen", kitchen: "In der Küche", shopping: "Einkaufsliste", hasEverything: "Alles Nötige ist da", check: "Vor dem Einkauf prüfen", buy: "Zu kaufen", reminder: "Vor dem Einkauf nicht vergessen", atHome: "Zu Hause", toBuy: "Kaufen", off: "Als aufgebraucht markieren", on: "Als vorhanden markieren", newItem: "Neuer Eintrag", close: "Schließen", what: "Was möchtest du hinzufügen?", placeholder: "Zum Beispiel Olivenöl", emoji: "Emoji", customEmoji: "Eigenes Emoji", chooseEmoji: "Emoji wählen", nowAvailable: "Ist zu Hause vorhanden", add: "Hinzufügen", empty: "Noch nichts hier", emptyHint: "Füge Dinge hinzu, die du zu Hause hast.", settings: "Einstellungen", theme: "Darstellung", accent: "Akzentfarbe", green: "Grün", blue: "Blau", light: "Hell", dark: "Dunkel", language: "Sprache", delete: "Löschen", product: ["Artikel", "Artikel", "Artikel"] },
  uk: { title: "Запаси", eyebrow: "МІЙ ДІМ", all: "Усе", available: "Є вдома", needed: "Купити", kitchen: "На кухні", shopping: "Список покупок", hasEverything: "Усе потрібне є вдома", check: "Перевірте перед походом у магазин", buy: "Потрібно купити", reminder: "Не забудьте перед походом у магазин", atHome: "Є вдома", toBuy: "Потрібно купити", off: "Позначити, що закінчилося", on: "Позначити, що є вдома", newItem: "Новий предмет", close: "Закрити", what: "Що додати?", placeholder: "Наприклад, оливкову олію", emoji: "Емодзі", customEmoji: "Свій емодзі", chooseEmoji: "Вибрати емодзі", nowAvailable: "Зараз є вдома", add: "Додати", empty: "Тут поки порожньо", emptyHint: "Додайте те, що зазвичай буває вдома.", settings: "Налаштування", theme: "Оформлення", accent: "Акцентний колір", green: "Зелений", blue: "Блакитний", light: "Світла", dark: "Темна", language: "Мова", delete: "Видалити", product: ["продукт", "продукти", "продуктів"] },
};

const iconOptions = [["🥛", "var(--blue)"], ["🥚", "var(--orange)"], ["🍞", "var(--purple)"], ["🍎", "var(--pink)"], ["🧀", "var(--orange)"], ["🥬", "var(--soft-lime)"], ["☕", "var(--blue)"], ["🍚", "var(--purple)"], ["🍝", "var(--orange)"]];
const storageKey = "home-stocks-items";
const preferencesKey = "home-stocks-preferences";
let items = loadItems();
let preferences = loadPreferences();
let currentFilter = "all";
let selectedEmoji = iconOptions[0];
let scannedProduct = null;

const $ = (selector) => document.querySelector(selector);
const itemsList = $("#itemsList");
const template = $("#itemTemplate");
const emptyState = $("#emptyState");
const addDialog = $("#addDialog");
const settingsDialog = $("#settingsDialog");
const addForm = $("#addForm");
const itemName = $("#itemName");

function t() { return copy[preferences.language]; }
function productInfoLabel() { return { ru: "Информация о продукте", en: "Product information", de: "Produktinformationen", uk: "Інформація про продукт" }[preferences.language]; }
function loadItems() { try { const saved = localStorage.getItem(storageKey); return saved ? JSON.parse(saved) : defaultItems; } catch { return defaultItems; } }
function loadPreferences() { try { return { theme: "light", accent: "green", language: "ru", ...JSON.parse(localStorage.getItem(preferencesKey)) }; } catch { return { theme: "light", accent: "green", language: "ru" }; } }
function saveItems() { localStorage.setItem(storageKey, JSON.stringify(items)); }
function savePreferences() { localStorage.setItem(preferencesKey, JSON.stringify(preferences)); }
function getVisibleItems() { return currentFilter === "available" ? items.filter((item) => item.available) : currentFilter === "needed" ? items.filter((item) => !item.available) : items; }
function displayName(item) { return item.id <= 5 ? itemTranslations[preferences.language][item.id - 1] : item.name; }
function pluralize(number, forms) { return preferences.language === "ru" || preferences.language === "uk" ? forms[number % 10 === 1 && number % 100 !== 11 ? 0 : number % 10 >= 2 && number % 10 <= 4 && (number % 100 < 10 || number % 100 >= 20) ? 1 : 2] : number === 1 ? forms[0] : forms[1]; }

function translateStaticUi() {
  const text = t();
  document.documentElement.lang = preferences.language;
  document.documentElement.dataset.theme = preferences.theme;
  document.documentElement.dataset.accent = preferences.accent;
  document.title = text.title;
  $(".eyebrow").textContent = text.eyebrow; $("h1").textContent = text.title;
  $("#openAdd").setAttribute("aria-label", text.add); $("#openSettings").setAttribute("aria-label", text.settings);
  $(".filters [data-filter='all']").textContent = text.all; $(".filters [data-filter='available']").textContent = text.available; $(".filters [data-filter='needed']").textContent = text.needed;
  $(".section-heading h2").textContent = text.kitchen; $("#showNeeded span:nth-child(2)").textContent = text.shopping;
  $("#emptyState p").textContent = text.empty; $("#emptyState span").textContent = text.emptyHint;
  $("#addDialog h2").textContent = text.newItem; $("#addDialog .close-button").setAttribute("aria-label", text.close); $("#addDialog label[for='itemName']").textContent = text.what; itemName.placeholder = text.placeholder; $("#emojiHeading").textContent = text.emoji; $("#customEmoji").setAttribute("aria-label", text.customEmoji); $(".availability-choice span").textContent = text.nowAvailable; $(".submit-button").textContent = text.add;
  $("#settingsHeading").textContent = text.settings; $("#settingsDialog .close-button").setAttribute("aria-label", text.close); $("#themeHeading").textContent = text.theme; $("#languageHeading").textContent = text.language; $("#themeOptions [data-theme='light'] span:last-child").textContent = text.light; $("#themeOptions [data-theme='dark'] span:last-child").textContent = text.dark;
  $("#accentHeading").textContent = text.accent; $("#accentOptions [data-accent='green'] span:last-child").textContent = text.green; $("#accentOptions [data-accent='blue'] span:last-child").textContent = text.blue;
  document.querySelectorAll("#themeOptions [data-theme]").forEach((button) => button.classList.toggle("is-selected", button.dataset.theme === preferences.theme));
  document.querySelectorAll("#accentOptions [data-accent]").forEach((button) => button.classList.toggle("is-selected", button.dataset.accent === preferences.accent));
  document.querySelectorAll("#languageOptions [data-language]").forEach((button) => button.classList.toggle("is-selected", button.dataset.language === preferences.language));
}

function render() {
  const visibleItems = getVisibleItems(); const available = items.filter((item) => item.available).length; const needed = items.length - available; const text = t();
  itemsList.replaceChildren();
  visibleItems.forEach((item) => {
    const card = template.content.firstElementChild.cloneNode(true); card.classList.toggle("is-needed", !item.available);
    const icon = card.querySelector(".item-icon"); icon.textContent = item.icon; icon.style.background = item.color; icon.setAttribute("aria-label", `${text.chooseEmoji}: ${displayName(item)}`);
    card.querySelector(".item-name").textContent = displayName(item); card.querySelector(".item-status").textContent = item.available ? text.atHome : text.toBuy;
    const toggle = card.querySelector(".availability-toggle"); toggle.checked = item.available; toggle.setAttribute("aria-label", `${item.available ? text.off : text.on}: ${displayName(item)}`);
    toggle.addEventListener("change", () => { item.available = toggle.checked; saveItems(); render(); });
    const deleteButton = card.querySelector(".delete-item"); deleteButton.textContent = text.delete; deleteButton.setAttribute("aria-label", `${text.delete}: ${displayName(item)}`);
    deleteButton.addEventListener("click", () => { items = items.filter((savedItem) => savedItem.id !== item.id); saveItems(); render(); });
    const infoButton = card.querySelector(".item-info"); infoButton.hidden = !item.productDetails;
    if (item.productDetails) {
      infoButton.setAttribute("aria-label", `${productInfoLabel()}: ${displayName(item)}`);
      infoButton.addEventListener("click", () => window.dispatchEvent(new CustomEvent("open-product-details", { detail: item.productDetails })));
    }
    const picker = card.querySelector(".emoji-picker"); picker.setAttribute("aria-label", text.chooseEmoji); renderEmojiOptions(picker, item.icon, ([emoji, color]) => { item.icon = emoji; item.color = color; saveItems(); render(); }, true);
    icon.addEventListener("click", () => { document.querySelectorAll(".item-card.is-emoji-picker-open").forEach((openCard) => openCard.classList.remove("is-emoji-picker-open")); card.classList.toggle("is-emoji-picker-open"); });
    addLongPressDelete(card); itemsList.append(card);
  });
  $("#availableCount").textContent = available; $("#totalCount").textContent = items.length; $("#itemCount").textContent = `${visibleItems.length} ${pluralize(visibleItems.length, text.product)}`; $("#neededBadge").textContent = needed;
  $("#summaryTitle").textContent = needed ? `${text.buy}: ${needed}` : text.hasEverything; $("#summarySubtitle").textContent = needed ? text.reminder : text.check; emptyState.hidden = visibleItems.length !== 0;
}

function updateFilterButtons() { document.querySelectorAll(".filter").forEach((button) => { const active = button.dataset.filter === currentFilter; button.classList.toggle("is-active", active); button.setAttribute("aria-selected", active); }); }
function renderEmojiOptions(container, activeEmoji, onSelect, includeCustom = false) { container.replaceChildren(); iconOptions.forEach(([emoji, color]) => { const button = document.createElement("button"); button.type = "button"; button.className = "emoji-option"; button.textContent = emoji; button.setAttribute("aria-label", emoji); button.classList.toggle("is-selected", emoji === activeEmoji); button.addEventListener("click", () => onSelect([emoji, color])); container.append(button); }); if (includeCustom) { const input = document.createElement("input"); input.type = "text"; input.inputMode = "text"; input.maxLength = 16; input.placeholder = "+"; input.className = "custom-emoji-button"; input.setAttribute("aria-label", t().customEmoji); input.addEventListener("change", () => { if (input.value.trim()) onSelect([input.value.trim(), "var(--soft-lime)"]); }); container.append(input); } }
function renderAddEmojiOptions() { renderEmojiOptions($("#addEmojiOptions"), selectedEmoji[0], (option) => { selectedEmoji = option; $("#customEmoji").value = ""; renderAddEmojiOptions(); }); }
function addLongPressDelete(card) {
  let pressTimer; let startX; let startY;
  const cancelPress = () => { window.clearTimeout(pressTimer); pressTimer = undefined; };
  card.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button, input, label")) return;
    startX = event.clientX; startY = event.clientY;
    pressTimer = window.setTimeout(() => { card.classList.add("is-delete-revealed"); }, 600);
  });
  card.addEventListener("pointermove", (event) => { if (Math.abs(event.clientX - startX) > 10 || Math.abs(event.clientY - startY) > 10) cancelPress(); });
  ["pointerup", "pointercancel", "pointerleave"].forEach((eventName) => card.addEventListener(eventName, cancelPress));
}
function addItem(event) { event.preventDefault(); const name = itemName.value.trim(); if (!name) return; const [icon, color] = selectedEmoji; items.unshift({ id: Date.now(), name, available: $("#initialAvailable").checked, icon, color, barcode: scannedProduct?.barcode, productDetails: scannedProduct || undefined }); saveItems(); addForm.reset(); $("#initialAvailable").checked = true; selectedEmoji = iconOptions[0]; scannedProduct = null; addDialog.close(); currentFilter = "all"; updateFilterButtons(); render(); }

$("#openAdd").addEventListener("click", () => { renderAddEmojiOptions(); addDialog.showModal(); requestAnimationFrame(() => itemName.focus()); });
$("#customEmoji").addEventListener("input", (event) => { const emoji = event.target.value.trim(); if (emoji) { selectedEmoji = [emoji, "var(--soft-lime)"]; renderAddEmojiOptions(); } });
$("#closeAdd").addEventListener("click", () => addDialog.close());
window.addEventListener("barcode-product-loaded", (event) => { scannedProduct = event.detail; });
window.addEventListener("barcode-product-cleared", () => { scannedProduct = null; });
$("#openSettings").addEventListener("click", () => settingsDialog.showModal()); addForm.addEventListener("submit", addItem);
document.querySelectorAll(".filter").forEach((button) => button.addEventListener("click", () => { currentFilter = button.dataset.filter; updateFilterButtons(); render(); }));
$("#showNeeded").addEventListener("click", () => { currentFilter = "needed"; updateFilterButtons(); render(); $(".list-section").scrollIntoView({ behavior: "smooth", block: "start" }); });
document.querySelectorAll("#themeOptions [data-theme]").forEach((button) => button.addEventListener("click", () => { preferences.theme = button.dataset.theme; savePreferences(); translateStaticUi(); render(); }));
document.querySelectorAll("#accentOptions [data-accent]").forEach((button) => button.addEventListener("click", () => { preferences.accent = button.dataset.accent; savePreferences(); translateStaticUi(); render(); }));
document.querySelectorAll("#languageOptions [data-language]").forEach((button) => button.addEventListener("click", () => { preferences.language = button.dataset.language; savePreferences(); translateStaticUi(); window.dispatchEvent(new Event("app-language-changed")); render(); }));
document.addEventListener("pointerdown", (event) => {
  if (!event.target.closest(".item-card.is-delete-revealed")) {
    document.querySelectorAll(".item-card.is-delete-revealed").forEach((card) => card.classList.remove("is-delete-revealed"));
  }
  if (!event.target.closest(".item-card.is-emoji-picker-open")) document.querySelectorAll(".item-card.is-emoji-picker-open").forEach((card) => card.classList.remove("is-emoji-picker-open"));
});

translateStaticUi(); updateFilterButtons(); render();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js"));
}
