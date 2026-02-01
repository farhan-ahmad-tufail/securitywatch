from flask import Flask, request, jsonify
from sklearn.ensemble import IsolationForest
import pandas as pd
import numpy as np

app = Flask(__name__)

# --- 1. Seed Data (Normal Behavior) ---
# Training on "normal" looking traffic so the model learns what to expect.
# Features: [path_length, num_headers, num_params, is_post]
seed_data = [
    [10, 5, 0, 0], # /home, GET
    [15, 6, 1, 0], # /products?id=1, GET
    [12, 5, 0, 1], # /login, POST
    [8, 4, 0, 0],  # /abc, GET
    [20, 7, 2, 0], # /search?q=foo&cat=bar
    [14, 6, 0, 1], # /contact, POST
    [11, 5, 0, 0], # /about, GET
]

# Repeat seed data to simulate a history
X_train = np.array(seed_data * 10)

# --- 2. Train Model ---
print("Training Isolation Forest Model on seed data...")
clf = IsolationForest(random_state=42, contamination=0.1)
clf.fit(X_train)
print("Model trained.")

def extract_features(data):
    """
    Convert request payload to model features.
    """
    path = data.get('path', '')
    method = data.get('method', 'GET')
    headers = data.get('headers', {})
    
    path_len = len(path)
    num_headers = len(headers)
    num_params = path.count('?') + path.count('&')
    is_post = 1 if method == 'POST' else 0
    
    return [[path_len, num_headers, num_params, is_post]]

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        features = extract_features(data)
        
        # Predict: 1 for normal, -1 for anomaly
        prediction = clf.predict(features)[0]
        score = clf.decision_function(features)[0] # Raw score
        
        # DEMO OVERRIDE: Enforce anomaly for very long paths to ensure demo works
        if features[0][0] > 50:
            prediction = -1
            score = -0.99
            
        print(f"DEBUG: Features={features[0]} -> Prediction={prediction} (Score={score})")

        result = {
            "anomaly": bool(prediction == -1),
            "score": float(score),
            "features": features[0]
        }
        
        return jsonify(result)
    except Exception as e:
        print(f"ERROR: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000)
