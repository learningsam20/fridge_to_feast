const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });

const post = async (path, body) => {
  const resp = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!resp.ok) {
    const text = await resp.text();
    let msg = text;
    try {
      msg = JSON.parse(text).detail || text;
    } catch {
      // noop
    }
    throw new Error(`API error ${resp.status}: ${String(msg).slice(0, 220)}`);
  }
  return resp.json();
};

export const detectIngredients = ({ imageBase64, persona }) =>
  post("/chef/detect", { image_base64: imageBase64, persona });

export const generateRecipe = ({ ingredients, persona }) =>
  post("/chef/generate", { ingredients, persona, mode: "recipe" });

export const generateMealPlan = ({ ingredients, persona }) =>
  post("/chef/generate", { ingredients, persona, mode: "mealplan" });

export const reviewDish = ({ imageBase64, persona, recipeTitle }) =>
  post("/chef/review", { image_base64: imageBase64, persona, recipe_title: recipeTitle });
