import { searchCities } from "../services/weather-service.js";

export function setupHomeLocation(button, onCity) {
  button.addEventListener("click", async () => {
    button.disabled = true;
    button.setAttribute("aria-busy", "true");

    try {
      const response = await searchCities("Monte Grande");
      const argentinaCity = response.results.find((result) =>
        result.name.toLowerCase() === "monte grande"
        && result.country === "Argentina"
      );
      const city = argentinaCity || {
        name: "Monte Grande",
        admin1: "Buenos Aires",
        country: "Argentina",
        latitude: -34.8222,
        longitude: -58.4731,
      };

      if (!city) {
        throw new Error("No encontramos Monte Grande. Probá con la búsqueda.");
      }
      await onCity(city);
    } catch (error) {
      const status =
        document.querySelector("#search-status")
        || document.querySelector("#forecast-status");
      if (status) {
        status.textContent = error.message;
        status.classList.add("status-message--error");
      }
    } finally {
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  });
}
