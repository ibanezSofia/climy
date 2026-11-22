from flask import Blueprint, current_app, jsonify, request

from ..services.open_meteo import ProviderError, get_forecast, search_locations

api = Blueprint("api", __name__)


@api.get("/health")
def health():
    return jsonify({"status": "ok"})


@api.get("/cities")
def cities():
    name = request.args.get("name", "").strip()
    if len(name) < 2:
        return jsonify({"error": "Escribí al menos dos caracteres para buscar."}), 400

    try:
        results = search_locations(name, current_app.config["UPSTREAM_TIMEOUT_SECONDS"])
    except ProviderError as error:
        return jsonify({"error": str(error)}), 502
    return jsonify({"results": results})


@api.get("/weather")
def weather():
    try:
        latitude = float(request.args["latitude"])
        longitude = float(request.args["longitude"])
    except (KeyError, TypeError, ValueError):
        return jsonify({"error": "Se requieren latitud y longitud numéricas."}), 400

    if not -90 <= latitude <= 90 or not -180 <= longitude <= 180:
        return jsonify({"error": "Las coordenadas están fuera de rango."}), 400

    try:
        forecast = get_forecast(
            latitude,
            longitude,
            current_app.config["UPSTREAM_TIMEOUT_SECONDS"],
        )
    except ProviderError as error:
        return jsonify({"error": str(error)}), 502
    return jsonify(forecast)
