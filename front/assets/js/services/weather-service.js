import { getJson } from "../core/api-client.js";

export function searchCities(query, signal) {
  return getJson("/cities", { name: query }, signal);
}

export function getWeather(latitude, longitude, signal) {
  return getJson("/weather", { latitude, longitude }, signal);
}
