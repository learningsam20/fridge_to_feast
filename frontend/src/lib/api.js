const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const RETRYABLE_STATUSES = new Set([502, 503, 504]);
const MAX_RETRIES = 3;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });

const post = async (path, body) => {
  let lastError = null;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const resp = await fetch(`${API}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (resp.ok) return resp.json();

      // Retry on transient upstream errors (Cloudflare 502, timeouts)
      if (RETRYABLE_STATUSES.has(resp.status) && attempt < MAX_RETRIES) {
        await sleep(600 * Math.pow(2, attempt));
        continue;
      }

      const text = await resp.text();
      let msg = text;
      try {
        msg = JSON.parse(text).detail || text;
      } catch {
        // strip HTML if present
        msg = String(text).replace(/<[^>]+>/g, "").trim().slice(0, 220) || `HTTP ${resp.status}`;
      }
      throw new Error(`API error ${resp.status}: ${String(msg).slice(0, 220)}`);
    } catch (e) {
      lastError = e;
      // Network-level fetch failure: also retry a couple of times
      if (attempt < MAX_RETRIES && e && !`${e.message}`.startsWith("API error")) {
        await sleep(600 * Math.pow(2, attempt));
        continue;
      }
      throw e;
    }
  }
  throw lastError || new Error("Request failed");
};

export const detectIngredients = ({ imageBase64, persona }) =>
  post("/chef/detect", { image_base64: imageBase64, persona });

export const generateRecipe = ({ ingredients, persona }) =>
  post("/chef/generate", { ingredients, persona, mode: "recipe" });

export const generateMealPlan = ({ ingredients, persona }) =>
  post("/chef/generate", { ingredients, persona, mode: "mealplan" });

export const reviewDish = ({ imageBase64, persona, recipeTitle }) =>
  post("/chef/review", { image_base64: imageBase64, persona, recipe_title: recipeTitle });
