import { getWeather, searchCities } from "../services/weather-service.js";
import { describeWeather, formatDay, formatTemperature } from "../utils/format.js";
import { renderDailyChart } from "../utils/charts.js";
import { setupHomeLocation } from "./location-home.js";

const status = document.querySelector("#forecast-status");
const list = document.querySelector("#daily-forecast");
const DEFAULT_CITY_QUERY = "Buenos Aires";

function setError(message) {
  status.textContent = message;
  status.classList.add("status-message--error");
}

function clearForecast() {
  list.replaceChildren();
  document.querySelector("#daily-chart").replaceChildren();
  document.querySelector(".forecast-page").setAttribute("aria-busy", "true");
  status.classList.remove("status-message--error");
  status.textContent = "Cargando pronóstico...";
}

function readCoordinates() {
  const query = new URLSearchParams(window.location.search);
  const latitude = Number(query.get("latitude"));
  const longitude = Number(query.get("longitude"));
  if (
    query.has("latitude")
    && query.has("longitude")
    && Number.isFinite(latitude)
    && Number.isFinite(longitude)
    && latitude >= -90
    && latitude <= 90
    && longitude >= -180
    && longitude <= 180
  ) {
    return {
      name: query.get("name") || "Tu ciudad",
      latitude,
      longitude,
    };
  }
  return null;
}

function renderForecast(days) {
  list.replaceChildren();
  const chartDays = days.map((day) => ({
    high: day.high,
    low: day.low,
    label: formatDay(day.date, { weekday: "short" }),
  }));
  renderDailyChart(document.querySelector("#daily-chart"), chartDays);

  days.forEach((day, index) => {
    const [description, symbol] = describeWeather(day.weather_code);
    const row = document.createElement("article");
    row.className = "forecast-day";
    const label = document.createElement("div");
    label.className = "forecast-day__label";
    const date = document.createElement("span");
    date.textContent = index === 0 ? "Hoy" : formatDay(day.date);
    const condition = document.createElement("span");
    condition.className = "forecast-day__description";
    condition.textContent = description;
    label.append(date, condition);

    const icon = document.createElement("span");
    icon.className = "forecast-day__symbol";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = symbol;

    const range = document.createElement("div");
    range.className = "forecast-day__range";
    const high = document.createElement("span");
    high.textContent = formatTemperature(day.high);
    const low = document.createElement("span");
    low.textContent = formatTemperature(day.low);
    range.append(high, low);

    const rain = document.createElement("div");
    rain.className = "forecast-day__rain";
    const probability = document.createElement("strong");
    probability.textContent = `${day.precipitation_probability}%`;
    const rainLabel = document.createElement("span");
    rainLabel.textContent = "prob. lluvia";
    rain.append(probability, rainLabel);
    row.append(label, icon, range, rain);
    list.append(row);
  });
}

async function initialize() {
  clearForecast();
  const query = new URLSearchParams(window.location.search);
  let usedDefaultCity = false;
  let city = readCoordinates();
  if (!city) {
    const requestedName = query.get("name")?.trim();
    const requestedCity = requestedName || DEFAULT_CITY_QUERY;
    usedDefaultCity = !requestedName;
    const response = await searchCities(requestedCity);
    city = response.results[0];
  }
  if (!city && query.get("name") && query.get("name").trim() !== DEFAULT_CITY_QUERY) {
    const defaultResponse = await searchCities(DEFAULT_CITY_QUERY);
    city = defaultResponse.results[0];
    usedDefaultCity = Boolean(city);
  }
  if (!city) {
    throw new Error("No encontramos esa ciudad. Volvé al inicio y probá con otra búsqueda.");
  }

  document.querySelector("#forecast-city").textContent = `Pronóstico en ${city.name}`;
  document.querySelector("#forecast-region").textContent = "Máximas, mínimas y chances de lluvia para los próximos siete días.";
  const weather = await getWeather(city.latitude, city.longitude);
  renderForecast(weather.daily);
  status.textContent = usedDefaultCity
    ? `Se mostró ${city.name} como ciudad predeterminada.`
    : "";
  document.querySelector(".forecast-page").setAttribute("aria-busy", "false");
}

initialize().catch((error) => {
  list.replaceChildren();
  document.querySelector("#daily-chart").replaceChildren();
  document.querySelector(".forecast-page").setAttribute("aria-busy", "false");
  setError(error.message);
});

const homeLocationButton = document.querySelector("#home-location");
if (homeLocationButton) {
  setupHomeLocation(homeLocationButton, (city) => {
    const url = new URL("pronostico.html", window.location.href);
    url.searchParams.set("name", city.name);
    url.searchParams.set("latitude", city.latitude);
    url.searchParams.set("longitude", city.longitude);
    window.location.href = url.href;
  });
}
