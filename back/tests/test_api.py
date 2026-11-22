import unittest
from unittest.mock import patch

from back.app import create_app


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

    def test_cors_is_limited_to_configured_frontend_origins(self):
        response = self.client.get(
            "/api/health",
            headers={"Origin": "http://localhost:5500"},
        )
        self.assertEqual(
            response.headers["Access-Control-Allow-Origin"],
            "http://localhost:5500",
        )


if __name__ == "__main__":
    unittest.main()
