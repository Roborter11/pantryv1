import { isFavorite, toggleFavorite } from "./favorites.js";

const detailCopy = {
  ru: {
    title: "Информация о продукте", close: "Закрыть", nutrition: "Пищевая ценность", per100: "На 100 г продукта",
    calories: "Калории", proteins: "Белки", fat: "Жиры", carbohydrates: "Углеводы", sugars: "Сахар", salt: "Соль",
    ingredients: "Состав", productionCountry: "Страна производства", addFavorite: "Добавить в избранное", removeFavorite: "Убрать из избранного",
  },
  en: {
    title: "Product information", close: "Close", nutrition: "Nutrition facts", per100: "Per 100 g",
    calories: "Calories", proteins: "Protein", fat: "Fat", carbohydrates: "Carbohydrates", sugars: "Sugars", salt: "Salt",
    ingredients: "Ingredients", productionCountry: "Country of production", addFavorite: "Add to favorites", removeFavorite: "Remove from favorites",
  },
  de: {
    title: "Produktinformationen", close: "Schließen", nutrition: "Nährwerte", per100: "Pro 100 g",
    calories: "Kalorien", proteins: "Eiweiß", fat: "Fett", carbohydrates: "Kohlenhydrate", sugars: "Zucker", salt: "Salz",
    ingredients: "Zutaten", productionCountry: "Herstellungsland", addFavorite: "Zu Favoriten hinzufügen", removeFavorite: "Aus Favoriten entfernen",
  },
  uk: {
    title: "Інформація про продукт", close: "Закрити", nutrition: "Харчова цінність", per100: "На 100 г продукту",
    calories: "Калорії", proteins: "Білки", fat: "Жири", carbohydrates: "Вуглеводи", sugars: "Цукор", salt: "Сіль",
    ingredients: "Склад", productionCountry: "Країна виробництва", addFavorite: "Додати до обраного", removeFavorite: "Прибрати з обраного",
  },
};

const dialog = document.querySelector("#productDetailDialog");
const closeButton = document.querySelector("#closeProductDetails");
const image = document.querySelector("#detailImage");
const imageFallback = document.querySelector("#detailImageFallback");
const favoriteButton = document.querySelector("#toggleFavorite");
let currentProduct = null;

function text() {
  return detailCopy[document.documentElement.lang] || detailCopy.ru;
}

function fill(selector, value) {
  document.querySelector(selector).textContent = value || "—";
}

function updateCopy() {
  const current = text();
  document.querySelectorAll("[data-product-copy]").forEach((element) => {
    element.textContent = current[element.dataset.productCopy];
  });
  closeButton.setAttribute("aria-label", current.close);
  updateFavoriteButton();
}

function updateFavoriteButton() {
  if (!currentProduct) return;
  const favorite = isFavorite(currentProduct);
  favoriteButton.classList.toggle("is-favorite", favorite);
  favoriteButton.textContent = favorite ? "★" : "☆";
  favoriteButton.setAttribute("aria-label", text()[favorite ? "removeFavorite" : "addFavorite"]);
}

function renderProduct(product) {
  if (!product) return;
  const nutrition = product.nutrition || {};
  image.hidden = !product.imageUrl;
  imageFallback.hidden = Boolean(product.imageUrl);
  image.src = product.imageUrl || "";
  image.alt = product.name || "";
  fill("#productDetailTitle", product.name);
  fill("#detailBrand", product.brand);
  fill("#detailCalories", nutrition.calories);
  fill("#detailProteins", nutrition.proteins);
  fill("#detailFat", nutrition.fat);
  fill("#detailCarbohydrates", nutrition.carbohydrates);
  fill("#detailSugars", nutrition.sugars);
  fill("#detailSalt", nutrition.salt);
  fill("#detailNutriScore", product.nutriScore);
  fill("#detailNovaScore", product.novaScore);
  fill("#detailIngredients", product.ingredients);
  fill("#detailCountry", product.country);
  updateFavoriteButton();
}

export function showProductDetails(product) {
  if (!product) return;
  currentProduct = product;
  updateCopy();
  renderProduct(product);
  if (!dialog.open) dialog.showModal();
}

image.addEventListener("error", () => {
  image.hidden = true;
  imageFallback.hidden = false;
});

closeButton.addEventListener("click", () => dialog.close());
favoriteButton.addEventListener("click", () => {
  if (currentProduct) toggleFavorite(currentProduct);
});
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  dialog.close();
});
window.addEventListener("open-product-details", (event) => showProductDetails(event.detail));
window.addEventListener("favorite-status-changed", () => updateFavoriteButton());
window.addEventListener("app-language-changed", () => {
  updateCopy();
  renderProduct(currentProduct);
});
updateCopy();
