import { API_BASE } from "../config/api.js";

export async function getJson(path, parameters = {}, signal) {
  const url = new URL(`${API_BASE}${path}`);
  for (const [key, value] of Object.entries(parameters)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  let response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }
    throw new Error("No pudimos conectar con el servicio del clima. Revisá que el backend esté en marcha.");
  }

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "No se pudo completar la consulta.");
  }
  return payload;
}
