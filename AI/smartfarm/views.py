import joblib
import numpy as np
from rest_framework.decorators import api_view
from rest_framework.response import Response
import os
import logging
from django.conf import settings
from .models import IrrigationData, PoultryData, FenceData, GPSData
from .serializers import (
    IrrigationDataSerializer,
    PoultryDataSerializer,
    FenceDataSerializer,
    GPSDataSerializer
)


logger = logging.getLogger(__name__)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Initialize models dictionary
models = {}

def load_models():
    """Load all models with proper error handling"""
    model_files = {
        "irrigation": "irrigation_model.pkl",
        "poultry": "poultry_model.pkl", 
        "fence": "fence_model.pkl",
        "gps": "gps_model.pkl",
    }
    
    for device, filename in model_files.items():
        try:
            model_path = os.path.join(BASE_DIR, filename)
            if os.path.exists(model_path):
                models[device] = joblib.load(model_path)
                logger.info(f"✓ Successfully loaded {device} model")
            else:
                logger.warning(f"⚠️ Model file not found: {filename}")
                models[device] = None
        except Exception as e:
            logger.error(f"❌ Error loading {device} model: {e}")
            models[device] = None

# Load models when the module is imported
load_models()

@api_view(["POST"])
def predict_device_action(request):
    device = request.data.get("device", "").lower()
    
    # Check if device is supported and model is loaded
    if device not in models:
        return Response({"error": "Unknown device. Supported devices: irrigation, poultry, fence, gps"}, status=400)
    
    if models[device] is None:
        return Response({"error": f"Model for {device} is not available"}, status=500)
    
    try:
        # Predictions based on device with proper data validation
        if device == "irrigation":
            # Validate and extract parameters
            soil = float(request.data.get("soil", 0))
            temp = float(request.data.get("temp", 0))
            humidity = float(request.data.get("humidity", 0))
            water = float(request.data.get("water", 0))
            
            X = np.array([[soil, temp, humidity, water]])
            pred = models[device].predict(X)[0]
            action = "PUMP_ON" if pred == 1 else "PUMP_OFF"
            reason = "Automated irrigation AI decision based on soil conditions"
        
        elif device == "poultry":
            temp = float(request.data.get("temp", 0))
            humidity = float(request.data.get("humidity", 0))
            
            X = np.array([[temp, humidity]])
            pred = models[device].predict(X)[0]
            action = "FAN_ON" if pred == 1 else "FAN_OFF"
            reason = "Poultry environment control based on temperature and humidity"
        
        elif device == "fence":
            intrusion_detected = float(request.data.get("intrusion_detected", 0))
            
            X = np.array([[intrusion_detected]])
            pred = models[device].predict(X)[0]
            action = "ALERT_ON" if pred == 1 else "ALERT_OFF"
            reason = "Fence intrusion monitoring system"
        
        elif device == "gps":
            latitude = float(request.data.get("latitude", 0))
            longitude = float(request.data.get("longitude", 0))
            
            X = np.array([[latitude, longitude]])
            pred = models[device].predict(X)[0]
            action = "OK" if pred == 0 else "ALERT_OUT_OF_BOUND"
            reason = "Geofence boundary monitoring"

        return Response({
            "device": device, 
            "action": action, 
            "reason": reason,
            "prediction_value": int(pred),
            "status": "success"
        })
        
    except ValueError as e:
        logger.error(f"Invalid input data for {device}: {e}")
        return Response({"error": "Invalid input data. Please check your parameters."}, status=400)
    except Exception as e:
        logger.error(f"Prediction error for {device}: {e}")
        return Response({"error": "Internal server error during prediction"}, status=500)

@api_view(['GET'])
def device_history(request, device_type):
    try:
        if device_type == "irrigation":
            data = IrrigationData.objects.all().order_by('-timestamp')[:10]
            serializer = IrrigationDataSerializer(data, many=True)
        elif device_type == "poultry":
            data = PoultryData.objects.all().order_by('-timestamp')[:10]
            serializer = PoultryDataSerializer(data, many=True)
        elif device_type == "fence":
            data = FenceData.objects.all().order_by('-timestamp')[:10]
            serializer = FenceDataSerializer(data, many=True)
        elif device_type == "gps":
            data = GPSData.objects.all().order_by('-timestamp')[:10]
            serializer = GPSDataSerializer(data, many=True)
        else:
            return Response({"error": "Invalid device type"}, status=400)
            
        return Response(serializer.data)
    except Exception as e:
        return Response({"error": str(e)}, status=500)