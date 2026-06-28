import joblib
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "backend", "models")

encoders = joblib.load(os.path.join(MODEL_DIR, 'encoders.joblib'))

for name, enc in encoders.items():
    if hasattr(enc, 'classes_'):
        print(f"Encoder {name} classes: {enc.classes_}")
    else:
        print(f"Encoder {name}: {enc}")
