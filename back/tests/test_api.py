import unittest
from unittest.mock import patch

from back.app import create_app
from back.app.services.open_meteo import (
    ProviderError,
    get_forecast,
    search_locations,
)


class WeatherApiTests(unittest.TestCase):
    def setUp(self):
        self.client = create_app().test_client()

    def test_health_returns_ok(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json, {"status": "ok"})

    def test_city_search_requires_two_characters(self):
        response = self.client.get("/api/cities?name=a")
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json)

    @patch("back.app.routes.weather.search_locations", return_value=[{"name": "Rosario"}])
    def test_city_search_returns_provider_results(self, search_locations):
        response = self.client.get("/api/cities?name=Rosario")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["results"], [{"name": "Rosario"}])
        search_locations.assert_called_once()

    def test_weather_rejects_invalid_coordinates(self):
        response = self.client.get("/api/weather?latitude=91&longitude=0")
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json)

    @patch("back.app.routes.weather.get_forecast", return_value={"daily": []})
    def test_weather_passes_valid_coordinates(self, get_forecast):
        response = self.client.get("/api/weather?latitude=-34.6&longitude=-58.4")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json, {"daily": []})
        get_forecast.assert_called_once()

    @patch("back.app.routes.weather.get_forecast", side_effect=ProviderError(
        "El proveedor del clima devolvió datos incompletos de pronóstico."
    ))
    def test_weather_returns_controlled_provider_error(self, get_forecast):
        response = self.client.get("/api/weather?latitude=-34.6&longitude=-58.4")
        self.assertEqual(response.status_code, 502)
        self.assertIn("error", response.json)

    @patch("back.app.services.open_meteo._request_json")
    def test_search_rejects_malformed_provider_results(self, request_json):
        request_json.return_value = {"results": [{"name": "Sin coordenadas"}]}
        with self.assertRaises(ProviderError):
            search_locations("Sin", 12)

    @patch("back.app.services.open_meteo._request_json")
    def test_forecast_rejects_missing_payload_sections(self, request_json):
        request_json.return_value = {"timezone": "UTC", "current": {}}
        with self.assertRaises(ProviderError):
            get_forecast(-34.6, -58.4, 12)

    def test_cors_is_limited_to_configured_frontend_origins(self):
        response = self.client.get(
            "/api/health",
            headers={"Origin": "http://localhost:5500"},
        )
        self.assertEqual(
            response.headers["Access-Control-Allow-Origin"],
            "http://localhost:5500",
        )

    def test_cors_does_not_allow_unconfigured_origins(self):
        response = self.client.get(
            "/api/health",
            headers={"Origin": "https://example.invalid"},
        )
        self.assertNotIn("Access-Control-Allow-Origin", response.headers)

    def test_frontend_is_served_by_flask(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertIn(b"Climy", response.data)

    @patch("back.app.services.open_meteo._request_json")
    def test_forecast_normalizes_hourly_and_daily_data(self, request_json):
        hours = [f"2026-11-22T{hour:02d}:00" for hour in range(30)]
        request_json.return_value = {
            "timezone": "America/Argentina/Buenos_Aires",
            "current": {
                "time": hours[2],
                "temperature_2m": 22,
                "relative_humidity_2m": 55,
                "apparent_temperature": 23,
                "weather_code": 2,
                "wind_speed_10m": 8,
            },
            "hourly": {
                "time": hours,
                "temperature_2m": list(range(30)),
                "relative_humidity_2m": [55] * 30,
                "precipitation_probability": [0] * 30,
                "weather_code": [2] * 30,
            },
            "daily": {
                "time": ["2026-11-22", "2026-11-23"],
                "temperature_2m_max": [27, 28],
                "temperature_2m_min": [17, 18],
                "weather_code": [2, 3],
                "precipitation_probability_max": [10, 20],
            },
        }

        forecast = get_forecast(-34.6, -58.4, 12)

        self.assertEqual(len(forecast["hourly"]), 24)
        self.assertEqual(forecast["hourly"][0]["time"], hours[2])
        self.assertEqual(forecast["hourly"][0]["temperature"], 2)
        self.assertEqual(forecast["daily"][0]["high"], 27)


if __name__ == "__main__":
    unittest.main()
