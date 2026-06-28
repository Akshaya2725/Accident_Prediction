import joblib
import os
import pandas as pd
import numpy as np
import xgboost as xgb

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "backend", "models")

try:
    model = joblib.load(os.path.join(MODEL_DIR, 'xgboost_model.joblib'))
    encoders = joblib.load(os.path.join(MODEL_DIR, 'encoders.joblib'))
    
    # Create mock data
    input_data = {
        'latitude': [19.076],
        'longitude': [72.8777],
        'hour': [12],
        'isWeekend': [0],
        'weather': [encoders['weather'].transform(['Clear'])[0]],
        'roadType': [encoders['roadType'].transform(['Highway'])[0]],
        'vehicleType': [encoders['vehicleType'].transform(['Car'])[0]],
        'trafficDensity': [encoders['trafficDensity'].transform(['Medium'])[0]],
        'lightCondition': [encoders['lightCondition'].transform(['Daylight'])[0]],
        'roadCondition': [encoders['roadCondition'].transform(['Dry'])[0]],
        'speedLimit': [80]
    }
    X_df = pd.DataFrame(input_data)
    
    prediction_idx = int(model.predict(X_df)[0])
    print(f"Prediction index: {prediction_idx}")
    
    booster = model.get_booster()
    dmatrix = xgb.DMatrix(X_df)
    contribs = booster.predict(dmatrix, pred_contribs=True)
    print(f"Contribs shape: {contribs.shape}")
    
    contribs_0 = contribs[0]
    print(f"Contribs[0] shape: {contribs_0.shape}")
    
    feature_names = X_df.columns.tolist()
    for i, name in enumerate(feature_names):
        try:
            val = float(contribs_0[i])
            print(f"{name}: {val}")
        except Exception as e:
            print(f"Error for {name}: {e}")
            break

except Exception as e:
    print(f"Global error: {e}")
