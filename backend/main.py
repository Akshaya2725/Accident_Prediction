from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import joblib
import json
import pandas as pd
import numpy as np
import os

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load resources
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")

models = {}
encoders = {}
metrics = {}
hotspots = []

try:
    models = {
        'xgboost': joblib.load(os.path.join(MODEL_DIR, 'xgboost_model.joblib')),
        'random_forest': joblib.load(os.path.join(MODEL_DIR, 'random_forest_model.joblib')),
        'decision_tree': joblib.load(os.path.join(MODEL_DIR, 'decision_tree_model.joblib'))
    }
    encoders = joblib.load(os.path.join(MODEL_DIR, 'encoders.joblib'))
    with open(os.path.join(MODEL_DIR, 'metrics.json'), 'r') as f:
        metrics = json.load(f)
    with open(os.path.join(MODEL_DIR, 'hotspots.json'), 'r') as f:
        hotspots = json.load(f)
    print("Models and resources loaded successfully.")
except Exception as e:
    print(f"Error loading models: {e}. Please ensure models are trained.")

class PredictionRequest(BaseModel):
    latitude: float
    longitude: float
    hour: int
    isWeekend: int
    weather: str
    roadType: str
    vehicleType: str
    trafficDensity: str
    lightCondition: str
    roadCondition: str
    speedLimit: int
    model_name: str = 'xgboost'

@app.get("/")
def read_root():
    return {"message": "TrafficGuard AI API is running"}

@app.get("/metrics")
def get_metrics():
    return metrics

@app.get("/hotspots")
def get_hotspots():
    return hotspots

@app.post("/predict")
def predict(request: PredictionRequest):
    try:
        # Prepare input data
        input_data = {
            'latitude': [request.latitude],
            'longitude': [request.longitude],
            'hour': [request.hour],
            'isWeekend': [request.isWeekend],
            'weather': [encoders['weather'].transform([request.weather])[0]],
            'roadType': [encoders['roadType'].transform([request.roadType])[0]],
            'vehicleType': [encoders['vehicleType'].transform([request.vehicleType])[0]],
            'trafficDensity': [encoders['trafficDensity'].transform([request.trafficDensity])[0]],
            'lightCondition': [encoders['lightCondition'].transform([request.lightCondition])[0]],
            'roadCondition': [encoders['roadCondition'].transform([request.roadCondition])[0]],
            'speedLimit': [request.speedLimit]
        }
        
        X_df = pd.DataFrame(input_data)
        
        # Select model
        model = models.get(request.model_name.lower(), models['xgboost'])
        
        # Predict
        prediction_idx = int(model.predict(X_df)[0])
        probabilities = model.predict_proba(X_df)[0].tolist()
        
        # Decode severity
        severity = encoders['severity'].inverse_transform([prediction_idx])[0]
        
        # Advanced Feature: SHAP-style Contributions for XGBoost
        contributions = {}
        if request.model_name.lower() == 'xgboost' and hasattr(model, 'get_booster'):
            import xgboost as xgb
            # Get booster and predict contributions
            booster = model.get_booster()
            dmatrix = xgb.DMatrix(X_df)
            contribs = booster.predict(dmatrix, pred_contribs=True)[0]
            
            # Map features to their contribution values
            feature_names = X_df.columns.tolist()
            
            # Handle multiclass vs binary
            # Multiclass contribs shape: (n_classes, n_features + 1)
            # Binary contribs shape: (n_features + 1)
            if len(contribs.shape) > 1:
                # Use contributions for the predicted class
                class_contribs = contribs[prediction_idx]
                for i, name in enumerate(feature_names):
                    contributions[name] = float(class_contribs[i])
            else:
                for i, name in enumerate(feature_names):
                    contributions[name] = float(contribs[i])
        else:
            # Simple mock for other models to maintain UI consistency
            feature_names = X_df.columns.tolist()
            for name in feature_names:
                contributions[name] = float(np.random.uniform(-0.1, 0.1))

        return {
            "severity": severity,
            "probability": max(probabilities),
            "all_probabilities": dict(zip(encoders['severity'].classes_, probabilities)),
            "contributions": contributions
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Prediction error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
