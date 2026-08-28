const KEY = "cookbook";
const PANTRY = "pantry";
const PANTRY_SEEDED = "pantry_seeded";
const PANTRY_DEFAULTS = ["oil", "salt", "pepper", "garlic"];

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

export const loadPantry = () => {
  try {
    const raw = localStorage.getItem(PANTRY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
    // First-run seed only once so users who cleared it aren't overwritten
    if (!localStorage.getItem(PANTRY_SEEDED)) {
      localStorage.setItem(PANTRY, JSON.stringify(PANTRY_DEFAULTS));
      localStorage.setItem(PANTRY_SEEDED, "1");
      return [...PANTRY_DEFAULTS];
    }
    return [];
  } catch {
    return [];
  }
};

export const savePantry = (items) => {
  localStorage.setItem(PANTRY, JSON.stringify(items));
  localStorage.setItem(PANTRY_SEEDED, "1");
};

export const mergeWithPantry = (detected, pantry) => {
  const seen = new Set();
  const out = [];
  for (const list of [pantry, detected]) {
    for (const raw of list || []) {
      const v = String(raw || "").trim().toLowerCase();
      if (!v || seen.has(v)) continue;
      seen.add(v);
      out.push(v);
    }
  }
  return out;
};
