# TP5 – Analyse de Sentiment avec Flask & Hugging Face

## Structure du projet

```
sentiment_app/
├── app.py                  # Backend Flask
├── requirements.txt        # Dépendances Python
├── .env                    # Token API (à créer manuellement)
├── templates/
│   └── index.html          # Interface utilisateur
└── static/
    ├── css/style.css       # Mise en forme
    └── js/main.js          # Logique JavaScript
```

## Installation et lancement

### 1. Obtenir un token Hugging Face
- Créez un compte sur https://huggingface.co/
- Allez dans Settings → Access Tokens → New Token
- Copiez votre token

### 2. Configurer le token
Créez un fichier `.env` à la racine du projet :
```
HF_API_TOKEN=hf_votre_token_ici
```

Ou bien modifiez directement dans `app.py` la ligne :
```python
HF_API_TOKEN = "hf_votre_token_ici"
```

### 3. Installer les dépendances
```bash
pip install -r requirements.txt
```

### 4. Lancer l'application
```bash
python app.py
```

### 5. Accéder à l'interface
Ouvrez votre navigateur sur : http://localhost:5000

## Modèle utilisé
- **Nom :** cardiffnlp/twitter-roberta-base-sentiment-latest
- **Tâche :** Classification de sentiment (Positif / Neutre / Négatif)
- **Architecture :** RoBERTa fine-tuné sur Twitter
- **Lien :** https://huggingface.co/cardiffnlp/twitter-roberta-base-sentiment-latest

## Fonctionnement
1. L'utilisateur entre un texte dans l'interface
2. JavaScript envoie une requête POST à `/analyze`
3. Flask appelle l'API Hugging Face avec le texte
4. Le modèle retourne les scores pour chaque classe
5. L'interface affiche les résultats avec des barres animées
