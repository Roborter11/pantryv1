import { createProductThumbnail, formatDateTime, loadStoredArray, saveStoredValue } from "./app-utils.js";

const storageKey = "home-stocks-scan-history";
const maxEntries = 100;

const historyCopy = {
  ru: { title: "История сканирований", eyebrow: "СКАНЕР ШТРИХКОДОВ", close: "Закрыть", clear: "Очистить историю", empty: "Сканирований пока нет", emptyHint: "Отсканированные товары появятся здесь.", delete: "Удалить", entries: (count) => {
    const lastTwo = count % 100;
    const last = count % 10;
    const label = last === 1 && lastTwo !== 11 ? "сканирование" : last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? "сканирования" : "сканирований";
    return `${count} ${label}`;
  } },
  en: { title: "Scan history", eyebrow: "BARCODE SCANNER", close: "Close", clear: "Clear history", empty: "No scans yet", emptyHint: "Scanned products will appear here.", delete: "Delete", entries: (count) => `${count} ${count === 1 ? "scan" : "scans"}` },
  de: { title: "Scanverlauf", eyebrow: "BARCODE-SCANNER", close: "Schließen", clear: "Verlauf löschen", empty: "Noch keine Scans", emptyHint: "Gescannte Produkte erscheinen hier.", delete: "Löschen", entries: (count) => `${count} ${count === 1 ? "Scan" : "Scans"}` },
  uk: { title: "Історія сканувань", eyebrow: "СКАНЕР ШТРИХКОДІВ", close: "Закрити", clear: "Очистити історію", empty: "Сканувань поки немає", emptyHint: "Відскановані товари з’являться тут.", delete: "Видалити", entries: (count) => {
    const lastTwo = count % 100;
    const last = count % 10;
    const label = last === 1 && lastTwo !== 11 ? "сканування" : last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? "сканування" : "сканувань";
    return `${count} ${label}`;
  } },
};

const dialog = document.querySelector("#historyDialog");
const openButton = document.querySelector("#openHistory");
const closeButton = document.querySelector("#closeHistory");
const clearButton = document.querySelector("#clearHistory");
const list = document.querySelector("#historyList");
const empty = document.querySelector("#historyEmpty");
const count = document.querySelector("#historyCount");

function text() {
  return historyCopy[document.documentElement.lang] || historyCopy.ru;
}

let entries = loadStoredArray(storageKey, { limit: maxEntries, isValid: (entry) => Boolean(entry?.id && entry?.scannedAt && entry?.product?.barcode) });

function replaceEntries(nextEntries) {
  if (!saveStoredValue(storageKey, nextEntries)) return false;
  entries = nextEntries;
  return true;
}

function updateCopy() {
  const current = text();
  document.querySelectorAll("[data-history-copy]").forEach((element) => {
    element.textContent = current[element.dataset.historyCopy];
  });
  openButton.setAttribute("aria-label", current.title);
  closeButton.setAttribute("aria-label", current.close);
}

function removeEntry(id) {
  if (!replaceEntries(entries.filter((entry) => entry.id !== id))) return;
  render();
}

function createEntry(entry) {
  const row = document.createElement("article");
  row.className = "history-entry";

  const open = document.createElement("button");
  open.className = "history-open";
  open.type = "button";
  open.setAttribute("aria-label", entry.product.name || entry.barcode);
  open.addEventListener("click", () => {
    dialog.close();
    window.dispatchEvent(new CustomEvent("open-product-details", { detail: entry.product }));
  });

  open.append(createProductThumbnail(entry.product, { imageClass: "history-entry-image", fallbackClass: "history-entry-fallback", fallbackIcon: "⌁" }));

  const copy = document.createElement("div");
  copy.className = "history-entry-copy";
  const name = document.createElement("strong");
  name.className = "history-entry-name";
  name.textContent = entry.product.name || entry.barcode;
  const brand = document.createElement("span");
  brand.className = "history-entry-brand";
  brand.textContent = entry.product.brand || entry.barcode;
  const meta = document.createElement("time");
  meta.className = "history-entry-meta";
  meta.dateTime = entry.scannedAt;
  meta.textContent = formatDateTime(entry.scannedAt);
  copy.append(name, brand, meta);
  open.append(copy);

  const remove = document.createElement("button");
  remove.className = "history-delete";
  remove.type = "button";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `${text().delete}: ${entry.product.name || entry.barcode}`);
  remove.addEventListener("click", () => removeEntry(entry.id));
  row.append(open, remove);
  return row;
}

function render() {
  updateCopy();
  list.replaceChildren(...entries.map(createEntry));
  count.textContent = text().entries(entries.length);
  empty.hidden = entries.length !== 0;
  list.hidden = entries.length === 0;
  clearButton.disabled = entries.length === 0;
}

export function recordScan(product) {
  if (!product?.barcode) return;
  const nextEntries = [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, scannedAt: new Date().toISOString(), barcode: product.barcode, product }, ...entries].slice(0, maxEntries);
  if (!replaceEntries(nextEntries)) return;
  if (dialog.open) render();
}

openButton.addEventListener("click", () => {
  render();
  dialog.showModal();
});
closeButton.addEventListener("click", () => dialog.close());
clearButton.addEventListener("click", () => {
  if (!replaceEntries([])) return;
  render();
});
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  dialog.close();
});
window.addEventListener("app-language-changed", () => {
  updateCopy();
  if (dialog.open) render();
});
updateCopy();
