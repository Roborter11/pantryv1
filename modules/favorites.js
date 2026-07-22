import { createProductThumbnail, formatDateTime, getLocale, loadStoredArray, saveStoredValue } from "./app-utils.js";

const storageKey = "home-stocks-favorites";

const favoriteCopy = {
  ru: { title: "Избранное", eyebrow: "СОХРАНЕННЫЕ ТОВАРЫ", close: "Закрыть", search: "Поиск по названию", sort: "Сортировка по дате", newest: "Сначала новые", oldest: "Сначала старые", empty: "Избранное пока пусто", emptyHint: "Откройте карточку продукта и нажмите на звездочку.", remove: "Убрать из избранного", added: "Добавлено" },
  en: { title: "Favorites", eyebrow: "SAVED PRODUCTS", close: "Close", search: "Search by name", sort: "Sort by date", newest: "Newest first", oldest: "Oldest first", empty: "No favorites yet", emptyHint: "Open a product card and tap the star.", remove: "Remove from favorites", added: "Added" },
  de: { title: "Favoriten", eyebrow: "GESPEICHERTE PRODUKTE", close: "Schließen", search: "Nach Namen suchen", sort: "Nach Datum sortieren", newest: "Neueste zuerst", oldest: "Älteste zuerst", empty: "Noch keine Favoriten", emptyHint: "Produktkarte öffnen und auf den Stern tippen.", remove: "Aus Favoriten entfernen", added: "Hinzugefügt" },
  uk: { title: "Обране", eyebrow: "ЗБЕРЕЖЕНІ ТОВАРИ", close: "Закрити", search: "Пошук за назвою", sort: "Сортування за датою", newest: "Спочатку нові", oldest: "Спочатку старі", empty: "Обране поки порожнє", emptyHint: "Відкрийте картку продукту та натисніть на зірочку.", remove: "Прибрати з обраного", added: "Додано" },
};

const dialog = document.querySelector("#favoritesDialog");
const openButton = document.querySelector("#showFavorites");
const closeButton = document.querySelector("#closeFavorites");
const searchInput = document.querySelector("#favoriteSearch");
const sortSelect = document.querySelector("#favoriteSort");
const list = document.querySelector("#favoritesList");
const empty = document.querySelector("#favoritesEmpty");
const badge = document.querySelector("#favoriteBadge");

function text() {
  return favoriteCopy[document.documentElement.lang] || favoriteCopy.ru;
}

function productKey(product) {
  return product?.barcode || "";
}

let favorites = loadStoredArray(storageKey, { isValid: (entry) => Boolean(productKey(entry?.product) && entry?.addedAt) });

function replaceFavorites(nextFavorites) {
  if (!saveStoredValue(storageKey, nextFavorites)) return false;
  favorites = nextFavorites;
  return true;
}

function updateCopy() {
  const current = text();
  document.querySelectorAll("[data-favorite-copy]").forEach((element) => {
    element.textContent = current[element.dataset.favoriteCopy];
  });
  openButton.setAttribute("aria-label", current.title);
  closeButton.setAttribute("aria-label", current.close);
  searchInput.placeholder = current.search;
}

function filteredFavorites() {
  const locale = getLocale();
  const query = searchInput.value.trim().toLocaleLowerCase(locale);
  const result = favorites.filter((entry) => `${entry.product.name || ""} ${entry.product.brand || ""}`.toLocaleLowerCase(locale).includes(query));
  return result.sort((a, b) => sortSelect.value === "oldest" ? new Date(a.addedAt) - new Date(b.addedAt) : new Date(b.addedAt) - new Date(a.addedAt));
}

function removeFavorite(key) {
  if (!replaceFavorites(favorites.filter((entry) => productKey(entry.product) !== key))) return;
  window.dispatchEvent(new CustomEvent("favorite-status-changed", { detail: { key, favorite: false } }));
  render();
}

function createEntry(entry) {
  const row = document.createElement("article");
  row.className = "favorite-entry";
  const product = entry.product;

  const open = document.createElement("button");
  open.className = "favorite-open";
  open.type = "button";
  open.setAttribute("aria-label", product.name || product.barcode);
  open.addEventListener("click", () => {
    dialog.close();
    window.dispatchEvent(new CustomEvent("open-product-details", { detail: product }));
  });

  open.append(createProductThumbnail(product, { imageClass: "favorite-entry-image", fallbackClass: "favorite-entry-fallback", fallbackIcon: "★" }));

  const copy = document.createElement("div");
  copy.className = "favorite-entry-copy";
  const name = document.createElement("strong");
  name.className = "favorite-entry-name";
  name.textContent = product.name || product.barcode;
  const brand = document.createElement("span");
  brand.className = "favorite-entry-brand";
  brand.textContent = product.brand || product.barcode;
  const date = document.createElement("time");
  date.className = "favorite-entry-date";
  date.dateTime = entry.addedAt;
  date.textContent = `${text().added}: ${formatDateTime(entry.addedAt)}`;
  copy.append(name, brand, date);
  open.append(copy);

  const remove = document.createElement("button");
  remove.className = "favorite-remove";
  remove.type = "button";
  remove.textContent = "★";
  remove.setAttribute("aria-label", `${text().remove}: ${product.name || product.barcode}`);
  remove.addEventListener("click", () => removeFavorite(productKey(product)));
  row.append(open, remove);
  return row;
}

function render() {
  updateCopy();
  const visible = filteredFavorites();
  list.replaceChildren(...visible.map(createEntry));
  list.hidden = visible.length === 0;
  empty.hidden = visible.length !== 0;
  badge.textContent = favorites.length;
}

export function isFavorite(product) {
  const key = productKey(product);
  return Boolean(key && favorites.some((entry) => productKey(entry.product) === key));
}

export function toggleFavorite(product) {
  const key = productKey(product);
  if (!key) return false;
  const existing = favorites.some((entry) => productKey(entry.product) === key);
  const nextFavorites = existing
    ? favorites.filter((entry) => productKey(entry.product) !== key)
    : [{ addedAt: new Date().toISOString(), product }, ...favorites];
  if (!replaceFavorites(nextFavorites)) return existing;
  const favorite = !existing;
  window.dispatchEvent(new CustomEvent("favorite-status-changed", { detail: { key, favorite } }));
  if (dialog.open) render(); else badge.textContent = favorites.length;
  return favorite;
}

openButton.addEventListener("click", () => {
  searchInput.value = "";
  sortSelect.value = "newest";
  render();
  dialog.showModal();
  requestAnimationFrame(() => searchInput.focus());
});
closeButton.addEventListener("click", () => dialog.close());
searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  dialog.close();
});
window.addEventListener("app-language-changed", () => {
  updateCopy();
  if (dialog.open) render();
});
render();
