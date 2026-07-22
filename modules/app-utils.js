const localeByLanguage = { ru: "ru-RU", en: "en-GB", de: "de-DE", uk: "uk-UA" };

export function getLocale(language = document.documentElement.lang) {
  return localeByLanguage[language] || localeByLanguage.ru;
}

export function formatDateTime(value, language) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(getLocale(language), { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function loadStoredArray(key, { limit = Infinity, isValid = () => true } = {}) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value.filter(isValid).slice(0, limit) : [];
  } catch {
    return [];
  }
}

export function saveStoredValue(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function createProductThumbnail(product, { imageClass, fallbackClass, fallbackIcon }) {
  if (!product?.imageUrl) return createFallback();

  const image = document.createElement("img");
  image.className = imageClass;
  image.src = product.imageUrl;
  image.alt = "";
  image.addEventListener("error", () => image.replaceWith(createFallback()), { once: true });
  return image;

  function createFallback() {
    const fallback = document.createElement("span");
    fallback.className = fallbackClass;
    fallback.setAttribute("aria-hidden", "true");
    fallback.textContent = fallbackIcon;
    return fallback;
  }
}
