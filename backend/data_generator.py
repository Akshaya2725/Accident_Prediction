import pandas as pd
import numpy as np
import os
from datetime import datetime, timedelta

# Realistic centers for South India and Maharashtra
centers = [
    # Maharashtra
    {'lat': 19.076, 'lng': 72.8777, 'city': 'Mumbai', 'state': 'Maharashtra'},
    {'lat': 18.5204, 'lng': 73.8567, 'city': 'Pune', 'state': 'Maharashtra'},
    {'lat': 21.1458, 'lng': 79.0882, 'city': 'Nagpur', 'state': 'Maharashtra'},
    {'lat': 19.9975, 'lng': 73.7898, 'city': 'Nashik', 'state': 'Maharashtra'},
    # Karnataka
    {'lat': 12.9716, 'lng': 77.5946, 'city': 'Bengaluru', 'state': 'Karnataka'},
    # Tamil Nadu
    {'lat': 13.0827, 'lng': 80.2707, 'city': 'Chennai', 'state': 'Tamil Nadu'},
    # Telangana
    {'lat': 17.3850, 'lng': 78.4867, 'city': 'Hyderabad', 'state': 'Telangana'},
    # Kerala
    {'lat': 8.5241, 'lng': 76.9366, 'city': 'Thiruvananthapuram', 'state': 'Kerala'},
    # Andhra Pradesh
    {'lat': 17.6868, 'lng': 83.2185, 'city': 'Visakhapatnam', 'state': 'Andhra Pradesh'},
]

weather_options = ['Clear', 'Rain', 'Fog', 'Cloudy', 'Storm']
road_types = ['Highway', 'Urban Road', 'Intersection', 'Flyover', 'Bridge', 'Residential', 'National Highway', 'State Highway']
vehicle_types = ['Car', 'Motorcycle', 'Truck', 'Bus', 'Auto-rickshaw', 'Bicycle', 'Tractor']
days_of_week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
light_conditions = ['Daylight', 'Dawn/Dusk', 'Night - Lit', 'Night - Unlit']
road_conditions = ['Dry', 'Wet', 'Potholes', 'Under Construction', 'Oil Spill', 'Gravel']
traffic_densities = ['Low', 'Medium', 'High']
severities = ['Low', 'Medium', 'High', 'Fatal']

def generate_data(num_records=10000):
    np.random.seed(42)
    data = []
    
    for i in range(num_records):
        center = centers[np.random.randint(0, len(centers))]
        
        # Add some random jitter to coords
        lat = center['lat'] + np.random.normal(0, 0.05)
        lng = center['lng'] + np.random.normal(0, 0.05)
        
        hour = np.random.randint(0, 24)
        day_idx = np.random.randint(0, 7)
        weather = np.random.choice(weather_options, p=[0.6, 0.2, 0.1, 0.05, 0.05])
        road_type = np.random.choice(road_types)
        vehicle_type = np.random.choice(vehicle_types)
        light = np.random.choice(light_conditions)
        road_cond = np.random.choice(road_conditions)
        density = np.random.choice(traffic_densities)
        speed_limit = np.random.choice([30, 40, 50, 60, 80, 100, 120])
        
        # Logic to make severity non-random (for ML to learn)
        # Higher risk at night, bad weather, high speed
        risk_score = 0
        if hour < 6 or hour > 22: risk_score += 2.5 # Night is significantly riskier
        if weather in ['Rain', 'Storm', 'Fog']: risk_score += 2.0
        if road_cond in ['Wet', 'Potholes']: risk_score += 1.5
        if speed_limit > 80: risk_score += 1.5
        if density == 'High': risk_score += 1.0
        
        # Interaction: Night + Rain is extremely dangerous
        if (hour < 6 or hour > 22) and weather in ['Rain', 'Storm']:
            risk_score += 2.0
            
        # Interaction: High speed on bad roads
        if speed_limit > 80 and road_cond in ['Wet', 'Potholes']:
            risk_score += 1.5

        # Add Gaussian noise to make it less deterministic and prevent 100% confidence
        risk_score += np.random.normal(0, 2.0)
        
        # Determine Severity based on risk score (adjusted thresholds)
        if risk_score <= 2.5:
            severity = 'Low'
        elif risk_score <= 5.0:
            severity = 'Medium'
        elif risk_score <= 8.0:
            severity = 'High'
        else:
            severity = 'Fatal'
            
        data.append({
            'latitude': lat,
            'longitude': lng,
            'hour': hour,
            'dayOfWeek': days_of_week[day_idx],
            'weather': weather,
            'roadType': road_type,
            'vehicleType': vehicle_type,
            'trafficDensity': density,
            'lightCondition': light,
            'roadCondition': road_cond,
            'speedLimit': speed_limit,
            'severity': severity,
            'city': center['city'],
            'state': center['state'],
            'isWeekend': 1 if day_idx >= 5 else 0
        })
        
    df = pd.DataFrame(data)
    os.makedirs('data', exist_ok=True)
    df.to_csv('data/accident_data.csv', index=False)
    print(f"Generated {num_records} records in data/accident_data.csv")
    return df

if __name__ == "__main__":
    generate_data(10000)
