import joblib
import pandas as pd
import numpy as np
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "backend", "models")

model = joblib.load(os.path.join(MODEL_DIR, 'xgboost_model.joblib'))
encoders = joblib.load(os.path.join(MODEL_DIR, 'encoders.joblib'))

# Prepare input data
input_data = {
    'latitude': [19.0760],
    'longitude': [72.8777],
    'hour': [12],
    'isWeekend': [0],
    'weather': [encoders['weather'].transform(['Clear'])[0]],
    'roadType': [encoders['roadType'].transform(['Highway'])[0]],
    'vehicleType': [encoders['vehicleType'].transform(['Car'])[0]],
    'trafficDensity': [encoders['trafficDensity'].transform(['High'])[0]],
    'lightCondition': [encoders['lightCondition'].transform(['Daylight'])[0]],
    'roadCondition': [encoders['roadCondition'].transform(['Dry'])[0]],
    'speedLimit': [60]
}

X_df = pd.DataFrame(input_data)
print("Input shape:", X_df.shape)

try:
    pred = model.predict(X_df)
    print("Prediction:", pred)
    print("Prediction shape:", getattr(pred, 'shape', 'No shape'))
    pred_idx = int(pred[0])
    print("Prediction idx:", pred_idx)
except Exception as e:
    print(f"Error in predict: {e}")

try:
    proba = model.predict_proba(X_df)
    print("Proba:", proba)
except Exception as e:
    print(f"Error in predict_proba: {e}")
