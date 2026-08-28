const KEY = "cookbook";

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
