const API_BASE_URL = "https://world.openfoodfacts.org/api/v3/product";
const PRODUCT_FIELDS = [
  "product_name", "brands", "image_front_url", "image_url", "selected_images", "ingredients_text",
  "nutriscore_grade", "nutrition_grades", "nova_group", "nutriments", "nutrition",
  "origins", "manufacturing_places", "countries",
].join(",");
const nutrientFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

export class OpenFoodFactsError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

function numericValue(value) {
  return typeof value === "number" ? value : null;
}

function getNutrient(product, field) {
  const modern = product.nutrition?.aggregated_set?.nutrients?.[field]?.value;
  const legacy = product.nutriments?.[`${field}_100g`] ?? product.nutriments?.[field];
  return numericValue(modern) ?? numericValue(legacy);
}

function formatNutrient(value, unit = "g") {
  return value === null ? null : `${nutrientFormatter.format(value)} ${unit}`;
}

function getImageUrl(product, language) {
  const selected = product.selected_images?.front?.display;
  return [product.image_front_url, product.image_url, selected?.[language], selected?.en, ...Object.values(selected || {})].find((url) => typeof url === "string" && url) || null;
}

function normalizeProduct(product, barcode, language) {
  const caloriesInKcal = getNutrient(product, "energy-kcal");
  const calories = caloriesInKcal ?? getNutrient(product, "energy");
  const nutriScore = product.nutriscore_grade || product.nutrition_grades || product.nutriscore?.["2023"]?.grade || product.nutriscore?.["2021"]?.grade || null;
  const country = product.origins || product.manufacturing_places || product.countries || null;

  return {
    barcode,
    name: product.product_name || null,
    brand: product.brands || null,
    imageUrl: getImageUrl(product, language),
    ingredients: product.ingredients_text || null,
    nutriScore: nutriScore?.toUpperCase() || null,
    novaScore: product.nova_group ? String(product.nova_group) : null,
    nutrition: {
      calories: formatNutrient(calories, caloriesInKcal === null ? "kJ" : "kcal"),
      proteins: formatNutrient(getNutrient(product, "proteins")),
      fat: formatNutrient(getNutrient(product, "fat")),
      carbohydrates: formatNutrient(getNutrient(product, "carbohydrates")),
      sugars: formatNutrient(getNutrient(product, "sugars")),
      salt: formatNutrient(getNutrient(product, "salt")),
    },
    country,
  };
}

export async function lookupProductByBarcode(barcode, language = "ru", { signal } = {}) {
  if (!navigator.onLine) throw new OpenFoodFactsError("OFFLINE");

  const controller = new AbortController();
  let timedOut = false;
  const timeout = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 10000);
  const abortFromCaller = () => controller.abort();
  signal?.addEventListener("abort", abortFromCaller, { once: true });
  if (signal?.aborted) controller.abort();
  const url = new URL(`${API_BASE_URL}/${encodeURIComponent(barcode)}`);
  url.searchParams.set("product_type", "food");
  url.searchParams.set("lc", language);
  url.searchParams.set("fields", PRODUCT_FIELDS);

  try {
    const response = await fetch(url, { headers: { Accept: "application/json" }, signal: controller.signal });
    if (response.status === 404) throw new OpenFoodFactsError("NOT_FOUND");
    if (!response.ok) throw new OpenFoodFactsError("SERVER");
    const payload = await response.json();
    if (payload.status === 0 || !payload.product) throw new OpenFoodFactsError("NOT_FOUND");
    return normalizeProduct(payload.product, barcode, language);
  } catch (error) {
    if (error instanceof OpenFoodFactsError) throw error;
    if (error?.name === "AbortError") throw new OpenFoodFactsError(timedOut ? "TIMEOUT" : "NETWORK");
    if (error instanceof TypeError) throw new OpenFoodFactsError("NETWORK");
    throw new OpenFoodFactsError("SERVER");
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromCaller);
  }
}
