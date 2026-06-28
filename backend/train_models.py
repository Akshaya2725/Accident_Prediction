import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import SVC
from sklearn.linear_model import LogisticRegression
from sklearn.cluster import KMeans
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
import xgboost as xgb
import joblib
import os
import json

def train_pipeline():
    # 1. Load Data
    print("Loading dataset...")
    df = pd.read_csv('data/accident_data.csv')
    
    # 2. Preprocessing
    print("Preprocessing data...")
    categorical_cols = ['dayOfWeek', 'weather', 'roadType', 'vehicleType', 
                        'trafficDensity', 'lightCondition', 'roadCondition']
    
    encoders = {}
    for col in categorical_cols:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])
        encoders[col] = le
    
    # Target encoding
    target_le = LabelEncoder()
    df['severity'] = target_le.fit_transform(df['severity'])
    encoders['severity'] = target_le
    
    # Features and Target
    features = ['latitude', 'longitude', 'hour', 'isWeekend', 'weather', 
                'roadType', 'vehicleType', 'trafficDensity', 'lightCondition', 
                'roadCondition', 'speedLimit']
    X = df[features]
    y = df['severity']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # 3. Model Training & Evaluation
    models = {
        'XGBoost': xgb.XGBClassifier(n_estimators=100, learning_rate=0.05, max_depth=4, 
                                     reg_alpha=0.1, reg_lambda=1.0, random_state=42),
        'Random Forest': RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42),
        'Decision Tree': DecisionTreeClassifier(max_depth=8, random_state=42),
        'Logistic Regression': LogisticRegression(max_iter=1000, random_state=42),
        'SVM': SVC(probability=True, random_state=42)
    }
    
    metrics = {}
    os.makedirs('models', exist_ok=True)
    
    for name, model in models.items():
        print(f"Training {name}...")
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        
        metrics[name] = {
            'accuracy': float(accuracy_score(y_test, y_pred)),
            'precision': float(precision_score(y_test, y_pred, average='weighted')),
            'recall': float(recall_score(y_test, y_pred, average='weighted')),
            'f1Score': float(f1_score(y_test, y_pred, average='weighted'))
        }
        
        # Save model
        model_filename = f"models/{name.lower().replace(' ', '_')}_model.joblib"
        joblib.dump(model, model_filename)
        print(f"Saved {name} to {model_filename}")
        
    # 4. K-Means Clustering for Hotspots
    print("Running K-Means for hotspot detection...")
    kmeans = KMeans(n_clusters=10, random_state=42, n_init=10)
    df['cluster'] = kmeans.fit_predict(df[['latitude', 'longitude']])
    
    # Get cluster info
    hotspots = []
    centers = kmeans.cluster_centers_
    for i in range(10):
        cluster_data = df[df['cluster'] == i]
        hotspots.append({
            'id': i + 1,
            'latitude': float(centers[i][0]),
            'longitude': float(centers[i][1]),
            'accidentCount': int(len(cluster_data)),
            'riskScore': float(len(cluster_data) / (len(df)/10)), # Normalized risk
            'dominantCause': 'Overspeeding', # Simplified for dummy
            'avgSeverity': float(cluster_data['severity'].mean()),
            'name': f"Cluster {i+1}",
            'city': cluster_data['city'].iloc[0],
            'state': cluster_data['state'].iloc[0]
        })
    
    # Save hotspots and metrics
    with open('models/hotspots.json', 'w') as f:
        json.dump(hotspots, f)
    
    with open('models/metrics.json', 'w') as f:
        json.dump(metrics, f)
    
    # Save encoders
    joblib.dump(encoders, 'models/encoders.joblib')
    
    print("Pipeline complete. Metrics:")
    print(json.dumps(metrics, indent=4))

if __name__ == "__main__":
    train_pipeline()
