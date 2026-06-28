import joblib
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "backend", "models")

encoders = joblib.load(os.path.join(MODEL_DIR, 'encoders.joblib'))
for k, v in encoders.items():
    print(f"{k}: {type(v)}")
    res = v.transform(['Clear'] if k == 'weather' else [v.classes_[0]])
    print(f"  transform shape: {getattr(res, 'shape', 'No shape')}, type: {type(res)}")
    print(f"  [0] type: {type(res[0])}")
    try:
        float(res[0])
    except Exception as e:
        print(f"  Error float: {e}")
