"""
Flask Dashboard — Unified Trust Score Engine
------------------------------------------------
Serves the live dashboard and an API endpoint the frontend polls every
few seconds to refresh the trust score.

Run:
    cd dashboard
    python app.py
Then open http://127.0.0.1:5000
"""

import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), ".."))

from flask import Flask, jsonify, render_template
from fusion.engine import compute_trust_score

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/trust-score")
def api_trust_score():
    return jsonify(compute_trust_score())


if __name__ == "__main__":
    app.run(debug=True, port=5000)
