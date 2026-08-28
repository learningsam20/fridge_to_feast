const KEY = "cookbook";
const API_KEY = "openrouter_api_key";

export const loadHistory = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveHistory = (items) => {
  localStorage.setItem(KEY, JSON.stringify(items));
};

export const loadApiKey = () => localStorage.getItem(API_KEY) || "";
export const saveApiKey = (key) => localStorage.setItem(API_KEY, key);
