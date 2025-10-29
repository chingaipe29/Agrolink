from rest_framework import serializers
from .models import Device, IrrigationData, PoultryData, FenceData, GPSData, PredictionLog

class DeviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Device
        fields = '__all__'

class IrrigationDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = IrrigationData
        fields = '__all__'

class PoultryDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = PoultryData
        fields = '__all__'

class FenceDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = FenceData
        fields = '__all__'

class GPSDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = GPSData
        fields = '__all__'

class PredictionLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = PredictionLog
        fields = '__all__'