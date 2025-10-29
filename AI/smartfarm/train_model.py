import pandas as pd
from sklearn.tree import DecisionTreeClassifier
import joblib
import os

# Get the path to the current directory (where train_model.py is located)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

print(f"Current directory: {BASE_DIR}")

# Load CSV - make sure farm_dataset.csv is in the same directory as this script
csv_path = os.path.join(BASE_DIR, "farm_dataset.csv")
print(f"Looking for CSV at: {csv_path}")

if not os.path.exists(csv_path):
    print(f"❌ Error: CSV file not found at {csv_path}")
    print("Please make sure farm_dataset.csv is in the same directory as train_model.py")
    exit()

df = pd.read_csv(csv_path)
print("✓ CSV loaded successfully")

# 1️⃣ Irrigation model
print("Training Irrigation Model...")
X_irrigation = df[['SoilMoisture', 'Temp_Irrigation', 'Humidity_Irrigation', 'WaterLevel']]
y_irrigation = df['Pump']
model_irrigation = DecisionTreeClassifier(max_depth=4, random_state=42)
model_irrigation.fit(X_irrigation, y_irrigation)
irrigation_path = os.path.join(BASE_DIR, 'irrigation_model.pkl')
joblib.dump(model_irrigation, irrigation_path)
print(f"✓ Irrigation model saved to: {irrigation_path}")

# 2️⃣ Poultry model
print("Training Poultry Model...")
X_poultry = df[['Temp_Poultry', 'Humidity_Poultry']]
y_poultry = df['Fan']
model_poultry = DecisionTreeClassifier(max_depth=3, random_state=42)
model_poultry.fit(X_poultry, y_poultry)
poultry_path = os.path.join(BASE_DIR, 'poultry_model.pkl')
joblib.dump(model_poultry, poultry_path)
print(f"✓ Poultry model saved to: {poultry_path}")

# 3️⃣ Fence/Intrusion model
print("Training Fence Model...")
X_fence = df[['Intrusion']]
y_fence = df['FenceAlert']
model_fence = DecisionTreeClassifier(max_depth=2, random_state=42)
model_fence.fit(X_fence, y_fence)
fence_path = os.path.join(BASE_DIR, 'fence_model.pkl')
joblib.dump(model_fence, fence_path)
print(f"✓ Fence model saved to: {fence_path}")

# 4️⃣ GPS/Geofence model
print("Training GPS Model...")
X_gps = df[['Latitude', 'Longitude']]
y_gps = df['GPSAlert']
model_gps = DecisionTreeClassifier(max_depth=3, random_state=42)
model_gps.fit(X_gps, y_gps)
gps_path = os.path.join(BASE_DIR, 'gps_model.pkl')
joblib.dump(model_gps, gps_path)
print(f"✓ GPS model saved to: {gps_path}")

print("\n🎉 All models trained and saved successfully!")
print("Please make sure the .pkl files are in your app directory alongside views.py")