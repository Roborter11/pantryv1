import { lookupProductByBarcode, OpenFoodFactsError } from "./open-food-facts.js";
import { showProductDetails } from "./product-detail.js";
import { recordScan } from "./scan-history.js";

const SCAN_FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e"];

const scannerCopy = {
  ru: {
    open: "Сканировать штрихкод", eyebrow: "ДОБАВЛЕНИЕ ПРОДУКТА", title: "Сканер штрихкодов", close: "Закрыть",
    cameraRequest: "Запрашиваем доступ к камере", pointCamera: "Наведите камеру на штрихкод", torch: "Фонарик",
    cameraError: "Не удалось открыть камеру. Проверьте разрешение и попробуйте снова.", unsupported: "Сканирование штрихкодов не поддерживается этим браузером.",
    found: "Штрихкод считан", lookupLoading: "Ищем товар в Open Food Facts…", notFound: "Товар с этим штрихкодом не найден. Добавьте название вручную.",
    offline: "Нет подключения к интернету. Проверьте сеть и попробуйте снова.", timeout: "Сервис отвечает слишком долго. Попробуйте ещё раз.", serverError: "Сервис Open Food Facts временно недоступен. Попробуйте позже.",
    calories: "Калории", proteins: "Белки", fat: "Жиры", carbohydrates: "Углеводы", sugars: "Сахар", salt: "Соль", ingredients: "Состав", productionCountry: "Страна производства", details: "Информация о продукте", manualLabel: "Или введите номер штрихкода", manualPlaceholder: "Например, 3017620422003", manualSearch: "Найти", manualRequired: "Введите номер штрихкода, состоящий из цифр.",
  },
  en: {
    open: "Scan barcode", eyebrow: "ADD PRODUCT", title: "Barcode Scanner", close: "Close",
    cameraRequest: "Requesting camera access", pointCamera: "Point the camera at a barcode", torch: "Flashlight",
    cameraError: "Couldn't open the camera. Check permissions and try again.", unsupported: "Barcode scanning isn't supported in this browser.",
    found: "Barcode scanned", lookupLoading: "Looking up this product in Open Food Facts…", notFound: "This barcode wasn't found. Add the product name manually.",
    offline: "No internet connection. Check your network and try again.", timeout: "The service is taking too long to respond. Try again.", serverError: "Open Food Facts is temporarily unavailable. Try again later.",
    calories: "Calories", proteins: "Protein", fat: "Fat", carbohydrates: "Carbohydrates", sugars: "Sugars", salt: "Salt", ingredients: "Ingredients", productionCountry: "Country of production", details: "Product information", manualLabel: "Or enter a barcode number", manualPlaceholder: "For example, 3017620422003", manualSearch: "Search", manualRequired: "Enter a barcode number using digits only.",
  },
  de: {
    open: "Barcode scannen", eyebrow: "PRODUKT HINZUFÜGEN", title: "Barcode-Scanner", close: "Schließen",
    cameraRequest: "Kamerazugriff wird angefordert", pointCamera: "Kamera auf den Barcode richten", torch: "Taschenlampe",
    cameraError: "Kamera konnte nicht geöffnet werden. Berechtigung prüfen und erneut versuchen.", unsupported: "Barcode-Scannen wird von diesem Browser nicht unterstützt.",
    found: "Barcode erkannt", lookupLoading: "Produkt wird in Open Food Facts gesucht…", notFound: "Dieser Barcode wurde nicht gefunden. Produktname manuell hinzufügen.",
    offline: "Keine Internetverbindung. Netzwerk prüfen und erneut versuchen.", timeout: "Der Dienst antwortet zu langsam. Bitte erneut versuchen.", serverError: "Open Food Facts ist vorübergehend nicht verfügbar. Später erneut versuchen.",
    calories: "Kalorien", proteins: "Eiweiß", fat: "Fett", carbohydrates: "Kohlenhydrate", sugars: "Zucker", salt: "Salz", ingredients: "Zutaten", productionCountry: "Herstellungsland", details: "Produktinformationen", manualLabel: "Oder Barcode-Nummer eingeben", manualPlaceholder: "Zum Beispiel 3017620422003", manualSearch: "Suchen", manualRequired: "Barcode-Nummer nur mit Ziffern eingeben.",
  },
  uk: {
    open: "Сканувати штрихкод", eyebrow: "ДОДАТИ ПРОДУКТ", title: "Сканер штрихкодів", close: "Закрити",
    cameraRequest: "Запитуємо доступ до камери", pointCamera: "Наведіть камеру на штрихкод", torch: "Ліхтарик",
    cameraError: "Не вдалося відкрити камеру. Перевірте дозвіл і спробуйте ще раз.", unsupported: "Сканування штрихкодів не підтримується цим браузером.",
    found: "Штрихкод зчитано", lookupLoading: "Шукаємо товар в Open Food Facts…", notFound: "Товар із цим штрихкодом не знайдено. Додайте назву вручну.",
    offline: "Немає інтернет-з’єднання. Перевірте мережу та повторіть спробу.", timeout: "Сервіс відповідає надто довго. Спробуйте ще раз.", serverError: "Open Food Facts тимчасово недоступний. Спробуйте пізніше.",
    calories: "Калорії", proteins: "Білки", fat: "Жири", carbohydrates: "Вуглеводи", sugars: "Цукор", salt: "Сіль", ingredients: "Склад", productionCountry: "Країна виробництва", details: "Інформація про продукт", manualLabel: "Або введіть номер штрихкоду", manualPlaceholder: "Наприклад, 3017620422003", manualSearch: "Знайти", manualRequired: "Введіть номер штрихкоду лише з цифр.",
  },
};

const dialog = document.querySelector("#scannerDialog");
const preview = document.querySelector("#scannerPreview");
const status = document.querySelector("#scannerStatus");
const permission = document.querySelector("#scannerPermission");
const openButton = document.querySelector("#openScanner");
const closeButton = document.querySelector("#closeScanner");
const torchButton = document.querySelector("#toggleTorch");
const result = document.querySelector("#barcodeResult");
const productPreview = document.querySelector("#productPreview");
const productLoading = document.querySelector("#productLoading");
const productError = document.querySelector("#productError");
const productContent = document.querySelector("#productContent");
const productImage = document.querySelector("#productImage");
const itemName = document.querySelector("#itemName");
const productDetailsButton = document.querySelector("#openProductDetails");
const manualBarcode = document.querySelector("#manualBarcode");
const searchBarcodeButton = document.querySelector("#searchBarcode");

let stream;
let detector;
let zxingReader;
let zxingControls;
let animationFrame;
let isScanning = false;
let torchEnabled = false;
let isStarting = false;
let scanSession = 0;
let activeLookupController;

const productValueElements = {
  name: document.querySelector("#productName"),
  brand: document.querySelector("#productBrand"),
  nutriScore: document.querySelector("#productNutriScore"),
  novaScore: document.querySelector("#productNovaScore"),
  calories: document.querySelector("#productCalories"),
  proteins: document.querySelector("#productProteins"),
  fat: document.querySelector("#productFat"),
  carbohydrates: document.querySelector("#productCarbohydrates"),
  sugars: document.querySelector("#productSugars"),
  salt: document.querySelector("#productSalt"),
  country: document.querySelector("#productCountry"),
  ingredients: document.querySelector("#productIngredients"),
};

function text() {
  return scannerCopy[document.documentElement.lang] || scannerCopy.ru;
}

function updateCopy() {
  const current = text();
  document.querySelectorAll("[data-scanner-copy]").forEach((element) => {
    element.textContent = current[element.dataset.scannerCopy];
  });
  closeButton.setAttribute("aria-label", current.close);
  manualBarcode.placeholder = current.manualPlaceholder;
}

function setStatus(message) {
  status.textContent = message;
}

function cancelLookup() {
  activeLookupController?.abort();
  activeLookupController = undefined;
}

function resetProductPreview({ cancelRequest = true } = {}) {
  if (cancelRequest) cancelLookup();
  productPreview.hidden = true;
  productLoading.hidden = true;
  productError.hidden = true;
  productContent.hidden = true;
  productDetailsButton.onclick = null;
  window.dispatchEvent(new Event("barcode-product-cleared"));
}

function showLookupError(error) {
  const current = text();
  const messages = { OFFLINE: current.offline, NETWORK: current.offline, TIMEOUT: current.timeout, NOT_FOUND: current.notFound, SERVER: current.serverError, INVALID: current.manualRequired };
  productPreview.hidden = false;
  productLoading.hidden = true;
  productContent.hidden = true;
  productError.hidden = false;
  productError.textContent = messages[error.code] || current.serverError;
}

function fillText(element, value) {
  element.textContent = value || "—";
}

function showBarcodeResult(barcode) {
  result.value = barcode;
  result.textContent = barcode;
  result.hidden = false;
}

function showProduct(product, addToHistory = true) {
  productPreview.hidden = false;
  productLoading.hidden = true;
  productError.hidden = true;
  productContent.hidden = false;
  productImage.hidden = !product.imageUrl;
  productImage.src = product.imageUrl || "";
  productImage.alt = product.name || "";
  fillText(productValueElements.name, product.name);
  fillText(productValueElements.brand, product.brand);
  fillText(productValueElements.nutriScore, product.nutriScore);
  fillText(productValueElements.novaScore, product.novaScore);
  fillText(productValueElements.calories, product.nutrition.calories);
  fillText(productValueElements.proteins, product.nutrition.proteins);
  fillText(productValueElements.fat, product.nutrition.fat);
  fillText(productValueElements.carbohydrates, product.nutrition.carbohydrates);
  fillText(productValueElements.sugars, product.nutrition.sugars);
  fillText(productValueElements.salt, product.nutrition.salt);
  fillText(productValueElements.country, product.country);
  fillText(productValueElements.ingredients, product.ingredients);
  productDetailsButton.onclick = () => showProductDetails(product);
  if (addToHistory) recordScan(product);
  if (product.name) itemName.value = product.name;
  window.dispatchEvent(new CustomEvent("barcode-product-loaded", { detail: product }));
}

async function lookupScannedProduct(barcode, { addToHistory = true } = {}) {
  cancelLookup();
  resetProductPreview({ cancelRequest: false });
  productPreview.hidden = false;
  productLoading.hidden = false;
  const controller = new AbortController();
  activeLookupController = controller;
  try {
    const product = await lookupProductByBarcode(barcode, document.documentElement.lang, { signal: controller.signal });
    if (activeLookupController !== controller) return;
    showProduct(product, addToHistory);
  } catch (error) {
    if (controller.signal.aborted || activeLookupController !== controller) return;
    showLookupError(error instanceof OpenFoodFactsError ? error : new OpenFoodFactsError("SERVER"));
  } finally {
    if (activeLookupController === controller) activeLookupController = undefined;
  }
}

function searchBarcodeManually() {
  const barcode = normalizeBarcode(manualBarcode.value.trim().replace(/[\s-]/g, ""));
  if (!barcode || !/^\d+$/.test(barcode)) {
    resetProductPreview();
    showLookupError(new OpenFoodFactsError("INVALID"));
    return;
  }
  manualBarcode.value = barcode;
  showBarcodeResult(barcode);
  lookupScannedProduct(barcode, { addToHistory: false });
}

function normalizeBarcode(value) {
  const code = value.replace(/\s/g, "");
  // Some cameras report UPC-A as EAN-13 with a leading zero.
  return code.length === 13 && code.startsWith("0") ? code.slice(1) : code;
}

async function createDetector() {
  if (!("BarcodeDetector" in window)) {
    throw new Error("UNSUPPORTED");
  }

  const supportedFormats = await window.BarcodeDetector.getSupportedFormats();
  const formats = SCAN_FORMATS.filter((format) => supportedFormats.includes(format));
  if (formats.length === 0) {
    throw new Error("UNSUPPORTED");
  }

  return new window.BarcodeDetector({ formats });
}

async function startScanner() {
  if (isScanning || isStarting) return;
  isStarting = true;
  const session = ++scanSession;
  updateCopy();
  permission.hidden = false;
  setStatus(text().cameraRequest);
  torchButton.disabled = true;
  torchButton.classList.remove("is-on");
  torchEnabled = false;

  try {
    const nextDetector = await createDetector();
    const nextStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } },
      audio: false,
    });
    if (session !== scanSession || !dialog.open) {
      nextStream.getTracks().forEach((track) => track.stop());
      return;
    }
    detector = nextDetector;
    stream = nextStream;
    preview.srcObject = stream;
    await preview.play();
    if (session !== scanSession || !dialog.open) {
      nextStream.getTracks().forEach((track) => track.stop());
      if (stream === nextStream) {
        stream = undefined;
        detector = undefined;
      }
      if (preview.srcObject === nextStream) {
        preview.pause();
        preview.srcObject = null;
      }
      return;
    }
    permission.hidden = true;
    setStatus(text().pointCamera);
    configureTorch();
    isScanning = true;
    scanFrame(session);
  } catch (error) {
    if (session !== scanSession) return;
    await stopScanner();
    if (error?.message === "UNSUPPORTED") {
      await startZXingFallback(++scanSession);
      return;
    }
    permission.hidden = true;
    setStatus(text().cameraError);
  } finally {
    isStarting = false;
  }
}

async function startZXingFallback(session) {
  try {
    const { BrowserMultiFormatReader, BarcodeFormat, DecodeHintType } = await import("https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/+esm");
    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E]);
    if (session !== scanSession || !dialog.open) return;
    const reader = new BrowserMultiFormatReader(hints);
    isScanning = true;
    const controls = await reader.decodeFromConstraints(
      { video: { facingMode: { ideal: "environment" } }, audio: false },
      preview,
      (scanResult) => {
        if (session === scanSession && scanResult?.getText()) handleDetection(normalizeBarcode(scanResult.getText()));
      },
    );
    if (session !== scanSession || !dialog.open) {
      controls?.stop?.();
      reader.reset?.();
      return;
    }
    zxingReader = reader;
    zxingControls = controls;
    stream = preview.srcObject instanceof MediaStream ? preview.srcObject : undefined;
    permission.hidden = true;
    setStatus(text().pointCamera);
    configureTorch();
  } catch {
    if (session !== scanSession) return;
    await stopScanner();
    permission.hidden = true;
    setStatus(text().unsupported);
  }
}

function configureTorch() {
  const [track] = stream?.getVideoTracks() || [];
  const capabilities = track?.getCapabilities?.();
  torchButton.disabled = !capabilities?.torch;
}

async function scanFrame(session) {
  if (session !== scanSession || !isScanning) return;
  if (preview.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
    animationFrame = requestAnimationFrame(() => scanFrame(session));
    return;
  }

  try {
    const activeDetector = detector;
    if (!activeDetector) return;
    const codes = await activeDetector.detect(preview);
    if (session !== scanSession || !isScanning) return;
    if (codes.length > 0 && codes[0].rawValue) {
      await handleDetection(normalizeBarcode(codes[0].rawValue));
      return;
    }
  } catch {
    // A transient frame read error should not stop the current scanning session.
  }

  if (session === scanSession && isScanning) animationFrame = requestAnimationFrame(() => scanFrame(session));
}

async function handleDetection(barcode) {
  if (!isScanning) return;
  isScanning = false;
  cancelAnimationFrame(animationFrame);
  if (navigator.vibrate) navigator.vibrate(120);
  showBarcodeResult(barcode);
  setStatus(text().found);
  await stopScanner();
  dialog.close();
  lookupScannedProduct(barcode);
}

async function toggleTorch() {
  const [track] = stream?.getVideoTracks() || [];
  if (!track || torchButton.disabled) return;

  try {
    torchEnabled = !torchEnabled;
    await track.applyConstraints({ advanced: [{ torch: torchEnabled }] });
    torchButton.classList.toggle("is-on", torchEnabled);
  } catch {
    torchEnabled = false;
    torchButton.classList.remove("is-on");
  }
}

async function stopScanner() {
  scanSession += 1;
  isScanning = false;
  isStarting = false;
  cancelAnimationFrame(animationFrame);
  animationFrame = undefined;
  if (torchEnabled) {
    const [track] = stream?.getVideoTracks() || [];
    if (track?.applyConstraints) {
      await track.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
    }
  }
  zxingControls?.stop?.();
  zxingReader?.reset?.();
  zxingControls = undefined;
  zxingReader = undefined;
  stream?.getTracks().forEach((track) => track.stop());
  stream = undefined;
  detector = undefined;
  preview.pause();
  preview.srcObject = null;
  torchEnabled = false;
  torchButton.disabled = true;
  torchButton.classList.remove("is-on");
}

openButton.addEventListener("click", async () => {
  if (dialog.open) return;
  resetProductPreview();
  dialog.showModal();
  await startScanner();
});

document.querySelector("#openAdd").addEventListener("click", resetProductPreview);
document.querySelector("#closeAdd").addEventListener("click", resetProductPreview);
document.querySelector("#addDialog").addEventListener("close", resetProductPreview);

closeButton.addEventListener("click", async () => {
  await stopScanner();
  dialog.close();
});

torchButton.addEventListener("click", toggleTorch);
searchBarcodeButton.addEventListener("click", searchBarcodeManually);
manualBarcode.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    searchBarcodeManually();
  }
});
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  stopScanner().finally(() => dialog.close());
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && dialog.open) stopScanner();
});

window.addEventListener("app-language-changed", updateCopy);
updateCopy();
