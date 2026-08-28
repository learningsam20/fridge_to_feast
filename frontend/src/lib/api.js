const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const DEFAULT_MODEL = "minimax/minimax-m3:free";

export const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });

export const analyzeImage = async ({ apiKey, systemPrompt, imageBase64, model = DEFAULT_MODEL }) => {
  const response = await fetch(`${API}/chef/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey || null,
      system_prompt: systemPrompt,
      image_base64: imageBase64,
      model,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    let msg = text;
    try {
      const j = JSON.parse(text);
      msg = j.detail || text;
    } catch {
      // ignore
    }
    throw new Error(`API error ${response.status}: ${String(msg).slice(0, 200)}`);
  }

  const data = await response.json();
  return data.content;
};
