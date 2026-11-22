from flask import Flask
from flask import request

from .config.settings import Settings
from .routes.weather import api


def create_app() -> Flask:
    app = Flask(__name__)
    app.config.from_object(Settings)
    app.register_blueprint(api, url_prefix="/api")

    @app.after_request
    def apply_cors(response):
        origin = request.headers.get("Origin")
        if origin in app.config["ALLOWED_ORIGINS"]:
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Access-Control-Allow-Methods"] = "GET, OPTIONS"
            response.headers["Access-Control-Allow-Headers"] = "Accept, Content-Type"
            response.headers["Vary"] = "Origin"
        return response

    return app
