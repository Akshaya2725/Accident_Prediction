import joblib
import pandas as pd
import numpy as np
import os
import xgboost as xgb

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
prediction_idx = int(model.predict(X_df)[0])

booster = model.get_booster()
dmatrix = xgb.DMatrix(X_df)
contribs = booster.predict(dmatrix, pred_contribs=True)[0]
print("contribs shape:", getattr(contribs, 'shape', 'No shape'))

feature_names = X_df.columns.tolist()
contributions = {}

try:
    if len(contribs.shape) > 1:
        class_contribs = contribs[prediction_idx]
        print("class_contribs shape:", getattr(class_contribs, 'shape', 'No shape'))
        for i, name in enumerate(feature_names):
            contributions[name] = float(class_contribs[i])
    else:
        for i, name in enumerate(feature_names):
            contributions[name] = float(contribs[i])
    print("Success")
except Exception as e:
    print(f"Error calculating contributions: {type(e).__name__}: {e}")
