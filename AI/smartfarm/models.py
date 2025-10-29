from django.db import models

# Create your models here.
from django.db import models
from django.utils import timezone

class Device(models.Model):
    DEVICE_TYPES = [
        ('irrigation', 'Irrigation System'),
        ('poultry', 'Poultry Control'),
        ('fence', 'Fence Security'),
        ('gps', 'GPS Tracking'),
    ]
    
    device_type = models.CharField(max_length=20, choices=DEVICE_TYPES)
    device_id = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=100)
    location = models.CharField(max_length=200, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)

class IrrigationData(models.Model):
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name='irrigation_data')
    soil_moisture = models.FloatField()
    temperature = models.FloatField()
    humidity = models.FloatField()
    water_level = models.FloatField()
    prediction = models.CharField(max_length=20)
    action_taken = models.CharField(max_length=20)
    timestamp = models.DateTimeField(default=timezone.now)

class PoultryData(models.Model):
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name='poultry_data')
    temperature = models.FloatField()
    humidity = models.FloatField()
    prediction = models.CharField(max_length=20)
    action_taken = models.CharField(max_length=20)
    timestamp = models.DateTimeField(default=timezone.now)

class FenceData(models.Model):
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name='fence_data')
    intrusion_detected = models.BooleanField()
    prediction = models.CharField(max_length=20)
    action_taken = models.CharField(max_length=20)
    timestamp = models.DateTimeField(default=timezone.now)

class GPSData(models.Model):
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name='gps_data')
    latitude = models.FloatField()
    longitude = models.FloatField()
    prediction = models.CharField(max_length=20)
    action_taken = models.CharField(max_length=20)
    timestamp = models.DateTimeField(default=timezone.now)

class PredictionLog(models.Model):
    device = models.ForeignKey(Device, on_delete=models.CASCADE)
    input_data = models.JSONField()
    prediction_result = models.JSONField()
    timestamp = models.DateTimeField(default=timezone.now)