from flask import Flask, render_template, request, jsonify
import requests
import os

app = Flask(__name__)

# Hugging Face API config
HF_API_URL = "https://router.huggingface.co/hf-inference/models/cardiffnlp/twitter-roberta-base-sentiment-latest"
HF_API_TOKEN = os.environ.get("HF_API_TOKEN", "hf_YOUR_TOKEN_HEREgit commit -m ")
HEADERS = {"Authorization": f"Bearer {HF_API_TOKEN}"}

LABEL_MAP = {
    "LABEL_0": "Négatif 😠",
    "LABEL_1": "Neutre 😐",
    "LABEL_2": "Positif 😊",
    "negative": "Négatif 😠",
    "neutral": "Neutre 😐",
    "positive": "Positif 😊",
}

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json()
    text = data.get("text", "").strip()

    if not text:
        return jsonify({"error": "Le texte est vide."}), 400
    if len(text) > 512:
        return jsonify({"error": "Texte trop long (max 512 caractères)."}), 400

    try:
        response = requests.post(
            HF_API_URL,
            headers=HEADERS,
            json={"inputs": text},
            timeout=15,
        )
        response.raise_for_status()
        results = response.json()

        # HF returns [[{label, score}, ...]]
        if isinstance(results, list) and isinstance(results[0], list):
            results = results[0]

        formatted = []
        for item in results:
            label_raw = item.get("label", "")
            label = LABEL_MAP.get(label_raw, label_raw)
            score = round(item.get("score", 0) * 100, 2)
            formatted.append({"label": label, "score": score})

        # Sort descending by score
        formatted.sort(key=lambda x: x["score"], reverse=True)
        return jsonify({"results": formatted, "input": text})

    except requests.exceptions.Timeout:
        return jsonify({"error": "Le modèle met trop de temps à répondre. Réessayez."}), 504
    except requests.exceptions.HTTPError as e:
        if response.status_code == 503:
            return jsonify({"error": "Modèle en cours de chargement. Attendez 20s et réessayez."}), 503
        return jsonify({"error": f"Erreur API Hugging Face : {str(e)}"}), 500
    except Exception as e:
        return jsonify({"error": f"Erreur inattendue : {str(e)}"}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
