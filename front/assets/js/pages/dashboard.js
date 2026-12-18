import { getWeather, searchCities } from "../services/weather-service.js";
import {
  describeWeather,
  formatHour,
  formatTemperature,
} from "../utils/format.js";
import { renderTemperatureChart } from "../utils/charts.js";
import { setupHomeLocation } from "./location-home.js";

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
let activeResultIndex = -1;
let searchMatches = [];

const homeLocationButton = document.querySelector("#home-location");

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
  searchMatches = cities;
  activeResultIndex = -1;
  input.removeAttribute("aria-activedescendant");
  input.setAttribute("aria-expanded", "false");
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
    button.id = `search-result-${results.children.length}`;
    button.setAttribute("aria-selected", "false");
    button.tabIndex = -1;
    name.className = "search-result__name";
    name.textContent = city.name;
    region.className = "search-result__region";
    region.textContent = cityLabel(city);
    button.append(name, region);
    button.addEventListener("click", () => loadCity(city));
    button.addEventListener("mouseenter", () => setActiveResult(results.children.length));
    results.append(button);
  }
  results.hidden = false;
  input.setAttribute("aria-expanded", "true");
  setStatus(searchStatus, `${cities.length} ${cities.length === 1 ? "ciudad encontrada" : "ciudades encontradas"}.`);
}

function setActiveResult(index) {
  const options = Array.from(results.querySelectorAll(".search-result"));
  if (options.length === 0) return;

  activeResultIndex = (index + options.length) % options.length;
  options.forEach((option, optionIndex) => {
    const isActive = optionIndex === activeResultIndex;
    option.classList.toggle("search-result--active", isActive);
    option.setAttribute("aria-selected", String(isActive));
  });

  const activeOption = options[activeResultIndex];
  input.setAttribute("aria-activedescendant", activeOption.id);
  activeOption.scrollIntoView({ block: "nearest" });
}

function closeSearchResults() {
  results.hidden = true;
  activeResultIndex = -1;
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
}

async function loadCity(city) {
  weatherRequest?.abort();
  weatherRequest = new AbortController();
  const request = weatherRequest;
  closeSearchResults();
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
  if (activeResultIndex >= 0 && !results.hidden) {
    loadCity(searchMatches[activeResultIndex]);
    return;
  }
  if (query.length < 2) {
    setStatus(searchStatus, "Escribí al menos dos caracteres para buscar.", true);
    return;
  }
  searchRequest?.abort();
  searchRequest = new AbortController();
  closeSearchResults();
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

input.addEventListener("keydown", (event) => {
  const optionCount = results.querySelectorAll(".search-result").length;
  if (results.hidden || optionCount === 0) {
    if (event.key === "Escape") {
      closeSearchResults();
    }
    return;
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    setActiveResult(activeResultIndex + 1);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    setActiveResult(activeResultIndex < 0 ? optionCount - 1 : activeResultIndex - 1);
  } else if (event.key === "Enter" && activeResultIndex >= 0) {
    event.preventDefault();
    loadCity(searchMatches[activeResultIndex]);
  } else if (event.key === "Escape") {
    event.preventDefault();
    closeSearchResults();
  } else if (event.key === "Home") {
    event.preventDefault();
    setActiveResult(0);
  } else if (event.key === "End") {
    event.preventDefault();
    setActiveResult(optionCount - 1);
  }
});

document.addEventListener("click", (event) => {
  if (!form.contains(event.target) && !results.contains(event.target)) {
    closeSearchResults();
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

if (homeLocationButton) {
  setupHomeLocation(homeLocationButton, loadCity);
}

loadDefaultCity();
