import json
import ssl
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

import truststore

GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
SSL_CONTEXT = truststore.SSLContext(ssl.PROTOCOL_TLS_CLIENT)


class ProviderError(Exception):
    """Raised when Open-Meteo cannot provide a usable response."""


def _request_json(url, parameters, timeout):
    request = Request(
        f"{url}?{urlencode(parameters)}",
        headers={"Accept": "application/json", "User-Agent": "Climy/1.0"},
    )
    try:
        with urlopen(request, timeout=timeout, context=SSL_CONTEXT) as response:
            return json.load(response)
    except HTTPError as error:
        raise ProviderError("El proveedor del clima respondió con un error.") from error
    except (URLError, TimeoutError) as error:
        raise ProviderError("No pudimos conectar con el proveedor del clima. Intentá de nuevo.") from error
    except (json.JSONDecodeError, UnicodeDecodeError) as error:
        raise ProviderError("El proveedor del clima devolvió una respuesta inválida.") from error


def _require_mapping(value, description):
    if not isinstance(value, dict):
        raise ProviderError(
            f"El proveedor del clima devolvió datos incompletos de {description}. "
            "Intentá de nuevo."
        )
    return value


def _require_list(value, description):
    if not isinstance(value, list):
        raise ProviderError(
            f"El proveedor del clima devolvió datos incompletos de {description}. "
            "Intentá de nuevo."
        )
    return value


def _require_keys(mapping, keys, description):
    missing = [key for key in keys if key not in mapping]
    if missing:
        raise ProviderError(
            f"El proveedor del clima devolvió datos incompletos de {description}. "
            "Intentá de nuevo."
        )


def _search_locations(name, timeout):
    payload = _request_json(
        GEOCODING_URL,
        {"name": name, "count": 100, "language": "es", "format": "json"},
        timeout,
    )
    payload = _require_mapping(payload, "búsqueda")
    results = payload.get("results", [])
    if results is None:
        results = []
    results = _require_list(results, "búsqueda")

    normalized = []
    for place in results:
        place = _require_mapping(place, "ciudades")
        _require_keys(place, ("name", "latitude", "longitude"), "ciudades")
        if not isinstance(place["name"], str) or not place["name"].strip():
            raise ProviderError(
                "El proveedor del clima devolvió datos incompletos de ciudades. "
                "Intentá de nuevo."
            )
        if not isinstance(place["latitude"], (int, float)) or not isinstance(
            place["longitude"], (int, float)
        ):
            raise ProviderError(
                "El proveedor del clima devolvió coordenadas inválidas. "
                "Intentá de nuevo."
            )
        normalized.append(
            {
                "name": place["name"],
                "country": place.get("country", ""),
                "admin1": place.get("admin1", ""),
                "latitude": place["latitude"],
                "longitude": place["longitude"],
            }
        )
    return normalized


def search_locations(name, timeout):
    results = _search_locations(name, timeout)
    if results or "," in name:
        return results

    words = name.split()
    for split in range(len(words) - 1, 0, -1):
        candidate = f"{' '.join(words[:split])}, {' '.join(words[split:])}"
        results = _search_locations(candidate, timeout)
        if results:
            return results
    return []


def get_forecast(latitude, longitude, timeout):
    payload = _request_json(
        FORECAST_URL,
        {
            "latitude": latitude,
            "longitude": longitude,
            "timezone": "auto",
            "forecast_days": 7,
            "current": (
                "temperature_2m,relative_humidity_2m,apparent_temperature,"
                "weather_code,wind_speed_10m"
            ),
            "hourly": (
                "temperature_2m,relative_humidity_2m,precipitation_probability,"
                "weather_code"
            ),
            "daily": (
                "weather_code,temperature_2m_max,temperature_2m_min,"
                "precipitation_probability_max"
            ),
        },
        timeout,
    )

    payload = _require_mapping(payload, "pronóstico")
    _require_keys(payload, ("timezone", "current", "hourly", "daily"), "pronóstico")
    current = _require_mapping(payload["current"], "clima actual")
    hourly = _require_mapping(payload["hourly"], "pronóstico por hora")
    daily = _require_mapping(payload["daily"], "pronóstico diario")

    _require_keys(
        current,
        (
            "time",
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "weather_code",
            "wind_speed_10m",
        ),
        "clima actual",
    )
    _require_keys(
        hourly,
        (
            "time",
            "temperature_2m",
            "relative_humidity_2m",
            "precipitation_probability",
            "weather_code",
        ),
        "pronóstico por hora",
    )
    _require_keys(
        daily,
        (
            "time",
            "temperature_2m_max",
            "temperature_2m_min",
            "weather_code",
            "precipitation_probability_max",
        ),
        "pronóstico diario",
    )

    hourly_times = _require_list(hourly["time"], "pronóstico por hora")
    daily_times = _require_list(daily["time"], "pronóstico diario")
    hourly_fields = (
        "temperature_2m",
        "relative_humidity_2m",
        "precipitation_probability",
        "weather_code",
    )
    daily_fields = (
        "temperature_2m_max",
        "temperature_2m_min",
        "weather_code",
        "precipitation_probability_max",
    )
    for field in hourly_fields:
        values = _require_list(hourly[field], "pronóstico por hora")
        if len(values) != len(hourly_times):
            raise ProviderError(
                "El proveedor del clima devolvió datos incompletos de pronóstico por hora. "
                "Intentá de nuevo."
            )
    for field in daily_fields:
        values = _require_list(daily[field], "pronóstico diario")
        if len(values) != len(daily_times):
            raise ProviderError(
                "El proveedor del clima devolvió datos incompletos de pronóstico diario. "
                "Intentá de nuevo."
            )
    start = next(
        (index for index, value in enumerate(hourly_times) if value >= current["time"]),
        0,
    )
    return {
        "timezone": payload["timezone"],
        "current": {
            "time": current["time"],
            "temperature": current["temperature_2m"],
            "humidity": current["relative_humidity_2m"],
            "apparent_temperature": current["apparent_temperature"],
            "weather_code": current["weather_code"],
            "wind_speed": current["wind_speed_10m"],
        },
        "hourly": [
            {
                "time": hourly["time"][index],
                "temperature": hourly["temperature_2m"][index],
                "humidity": hourly["relative_humidity_2m"][index],
                "precipitation_probability": hourly["precipitation_probability"][index],
                "weather_code": hourly["weather_code"][index],
            }
            for index in range(start, min(start + 24, len(hourly_times)))
        ],
        "daily": [
            {
                "date": daily["time"][index],
                "high": daily["temperature_2m_max"][index],
                "low": daily["temperature_2m_min"][index],
                "weather_code": daily["weather_code"][index],
                "precipitation_probability": daily["precipitation_probability_max"][index],
            }
            for index in range(len(daily["time"]))
        ],
    }
