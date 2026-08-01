from flask import Flask, render_template, request, jsonify
import requests
import os
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("WEATHER_API_KEY")

app = Flask(__name__, static_folder="static", template_folder="templates")


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/forecast")
def forecast():
    q = request.args.get("q")
    if not q:
        return jsonify({"error": "missing q parameter"}), 400

    url = "http://api.weatherapi.com/v1/forecast.json"
    params = {"key": API_KEY, "q": q, "days": 10, "aqi": "no", "alerts": "no"}

    try:
        resp = requests.get(url, params=params, timeout=10)
        resp.raise_for_status()
    except requests.RequestException as e:
        return jsonify({"error": "failed to reach weather API", "details": str(e)}), 502

    return jsonify(resp.json())


if __name__ == "__main__":
    app.run(debug=True)