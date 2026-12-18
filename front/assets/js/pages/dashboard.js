import { getWeather, searchCities } from "../services/weather-service.js";
import {
  describeWeather,
  formatHour,
  formatTemperature,
} from "../utils/format.js";
import { renderTemperatureChart } from "../utils/charts.js";

const form = document.querySelector("#city-search");
const input = document.querySelector("#city-query");
const results = document.querySelector("#search-results");
const searchStatus = document.querySelector("#search-status");
const forecastLinks = [
  document.querySelector("#forecast-link"),
  document.querySelector("#forecast-nav"),
  document.querySelector("#footer-forecast-link"),
];
let weatherRequest;
let searchRequest;

function setStatus(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("status-message--error", isError);
}

function cityLabel(city) {
  return [city.admin1, city.country].filter(Boolean).join(", ");
}

function makeForecastUrl(city) {
  const url = new URL("pages/pronostico.html", window.location.href);
  url.searchParams.set("name", city.name);
  url.searchParams.set("latitude", city.latitude);
  url.searchParams.set("longitude", city.longitude);
  return url.href;
}

function setValue(element, value, suffix) {
  const unit = document.createElement("span");
  unit.textContent = suffix;
  element.replaceChildren(document.createTextNode(String(value)), unit);
}

function clearWeatherDisplay(city) {
  document.querySelector("#city-name").textContent = city.name;
  document.querySelector("#city-region").textContent = cityLabel(city);
  document.querySelector("#current-symbol").textContent = "—";
  document.querySelector("#current-temperature").replaceChildren(
    document.createTextNode("--"),
    Object.assign(document.createElement("span"), { textContent: "°" }),
  );
  document.querySelector("#current-condition").textContent = "Cargando...";
  document.querySelector("#feels-like").textContent = "--°";
  document.querySelector("#current-humidity").replaceChildren(
    document.createTextNode("--"),
    Object.assign(document.createElement("span"), { textContent: "%" }),
  );
  document.querySelector("#current-wind").replaceChildren(
    document.createTextNode("--"),
    Object.assign(document.createElement("span"), { textContent: " km/h" }),
  );
  document.querySelector("#today-range").textContent = "--° / --°";
  document.querySelector("#updated-at").textContent = "Actualizando...";
  document.querySelector("#hourly-chart").replaceChildren();
  forecastLinks.forEach((link) => {
    link.removeAttribute("href");
  });
}

function showWeatherError(city) {
  document.querySelector("#city-name").textContent = city.name;
  document.querySelector("#city-region").textContent = cityLabel(city);
  document.querySelector("#current-symbol").textContent = "—";
  document.querySelector("#current-condition").textContent = "No disponible";
  document.querySelector("#feels-like").textContent = "--°";
  document.querySelector("#today-range").textContent = "--° / --°";
  document.querySelector("#updated-at").textContent = "No se pudo actualizar.";
  document.querySelector("#hourly-chart").replaceChildren();
  forecastLinks.forEach((link) => {
    link.removeAttribute("href");
  });
}

function showSearchResults(cities) {
  results.replaceChildren();
  if (cities.length === 0) {
    setStatus(searchStatus, "No encontramos ciudades con ese nombre. Probá con otra búsqueda.");
    results.hidden = true;
    return;
  }

  for (const city of cities) {
    const button = document.createElement("button");
    const name = document.createElement("span");
    const region = document.createElement("span");
    button.type = "button";
    button.className = "search-result";
    button.setAttribute("role", "option");
    name.className = "search-result__name";
    name.textContent = city.name;
    region.className = "search-result__region";
    region.textContent = cityLabel(city);
    button.append(name, region);
    button.addEventListener("click", () => loadCity(city));
    results.append(button);
  }
  results.hidden = false;
  setStatus(searchStatus, `${cities.length} ${cities.length === 1 ? "ciudad encontrada" : "ciudades encontradas"}.`);
}

async function loadCity(city) {
  weatherRequest?.abort();
  weatherRequest = new AbortController();
  const request = weatherRequest;
  results.hidden = true;
  setStatus(searchStatus, `Buscando el clima de ${city.name}...`);
  clearWeatherDisplay(city);
  document.querySelector("#weather").setAttribute("aria-busy", "true");

  try {
    const weather = await getWeather(city.latitude, city.longitude, request.signal);
    if (request.signal.aborted) return;
    const description = describeWeather(weather.current.weather_code);
    const today = weather.daily[0];
    document.querySelector("#current-symbol").textContent = description[1];
    setValue(document.querySelector("#current-temperature"), Math.round(weather.current.temperature), "°");
    document.querySelector("#current-condition").textContent = description[0];
    document.querySelector("#feels-like").textContent = formatTemperature(weather.current.apparent_temperature);
    setValue(document.querySelector("#current-humidity"), weather.current.humidity, "%");
    setValue(document.querySelector("#current-wind"), Math.round(weather.current.wind_speed), " km/h");
    document.querySelector("#today-range").textContent = `${formatTemperature(today.high)} / ${formatTemperature(today.low)}`;
    document.querySelector("#updated-at").textContent = `Actualizado a las ${formatHour(weather.current.time)}`;
    renderTemperatureChart(
      document.querySelector("#hourly-chart"),
      weather.hourly.map((hour) => ({ time: formatHour(hour.time), temperature: hour.temperature })),
    );
    forecastLinks.forEach((link) => { link.href = makeForecastUrl(city); });
    setStatus(searchStatus, `Mostrando el clima de ${city.name}.`);
  } catch (error) {
    if (error.name !== "AbortError") {
      setStatus(searchStatus, error.message, true);
      showWeatherError(city);
    }
  } finally {
    if (!request.signal.aborted) {
      document.querySelector("#weather").setAttribute("aria-busy", "false");
    }
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (query.length < 2) {
    setStatus(searchStatus, "Escribí al menos dos caracteres para buscar.", true);
    return;
  }
  searchRequest?.abort();
  searchRequest = new AbortController();
  results.hidden = true;
  setStatus(searchStatus, "Buscando ciudades...");
  try {
    const response = await searchCities(query, searchRequest.signal);
    showSearchResults(response.results);
  } catch (error) {
    if (error.name !== "AbortError") {
      setStatus(searchStatus, error.message, true);
    }
  }
});

document.addEventListener("click", (event) => {
  if (!form.contains(event.target) && !results.contains(event.target)) {
    results.hidden = true;
  }
});

async function loadDefaultCity() {
  try {
    const response = await searchCities("Buenos Aires");
    if (response.results.length > 0) {
      await loadCity(response.results[0]);
    } else {
      setStatus(searchStatus, "Buscá una ciudad para consultar el clima.");
    }
  } catch (error) {
    setStatus(searchStatus, error.message, true);
    document.querySelector("#city-name").textContent = "Buscá una ciudad";
    document.querySelector("#city-region").textContent = "El clima aparecerá acá.";
  }
}

loadDefaultCity();
