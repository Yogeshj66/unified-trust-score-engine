# Unified Device & Network Trust Score Engine

A real-time trust scoring system that fuses **Wi-Fi**, **USB**, and **Bluetooth**
threat signals into a single live "trust score" for the machine's connection
environment — with per-module explainability.

Built as a final year cybersecurity project, extending two earlier standalone
tools (Smart Wi-Fi Threat Detection System, AI-Based USB Device Trust Analyzer)
into one fused, dashboard-driven engine.

## Why this project

Most trust-scoring tools look at a single attack surface. This project fuses
three (Wi-Fi network trust, USB device trust, nearby Bluetooth trust) into one
weighted score, so a compromised environment gets flagged even if any single
signal looks fine on its own.

## Architecture

```
wifi_module/        Scapy/Npcap packet capture -> Random Forest -> Wi-Fi sub-score
usb_module/          pyudev live device monitor -> Random Forest -> USB sub-score
bluetooth_module/    bleak BLE scan -> rule-based scoring -> Bluetooth sub-score
fusion/               weighted fusion of all three sub-scores -> final Trust Score
dashboard/            Flask app + live-polling frontend
models/               trained .pkl model files (not committed — see below)
datasets/             training data (CICIDS2017 subset etc. — not committed)
```

Each module exposes exactly one function (`get_wifi_subscore()`,
`get_usb_subscore()`, `get_bluetooth_subscore()`) returning:

```json
{
  "module": "wifi",
  "score": 82,
  "flags": ["WPA2 in use - consider WPA3"],
  "raw_features": { }
}
```

The fusion layer combines these with fixed weights (Wi-Fi 0.40, USB 0.35,
Bluetooth 0.25 — tune and justify these in your report) into one final score,
labeled **Trusted / Caution / Untrusted**.

## Getting started

```bash
python -m venv venv
source venv/bin/activate      # venv\Scripts\activate on Windows
pip install -r requirements.txt

cd dashboard
python app.py
```

Open `http://127.0.0.1:5000` — the dashboard polls `/api/trust-score` every
7 seconds and shows the live fused score plus a breakdown per module.

## Wiring in your existing models

The Wi-Fi and USB modules currently run in **demo mode** (randomized but
realistic feature values, rule-based scoring) so the whole pipeline works
out of the box with zero setup. To plug in your real trained models:

1. Drop your trained `.pkl` files into `models/` as `wifi_rf_model.pkl` and
   `usb_rf_model.pkl`.
2. In `wifi_module/detector.py`, replace `capture_features()` with your real
   Scapy/Npcap capture + feature extraction logic.
3. In `usb_module/detector.py`, replace `capture_devices()` with your real
   pyudev monitoring logic.
4. In both files, swap the `rule_based_score()` call inside the `if model is
   not None:` branch for a real `model.predict_proba()` call.

## Roadmap / future work

- [ ] Replace fixed fusion weights with a learned meta-model trained on
      labeled safe/compromised environment scenarios
- [ ] Wire SHAP explainability into the Wi-Fi Random Forest model and surface
      top contributing features on the dashboard
- [ ] Historical/crowdsourced network reputation scoring
- [ ] WebSocket-based live updates instead of polling

## Tech stack

Python, Flask, scikit-learn, Scapy, pyudev, bleak, SHAP

## License

MIT — see [LICENSE](LICENSE)
