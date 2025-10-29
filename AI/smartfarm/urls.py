from django.urls import path
from .views import predict_device_action,device_history  # Import from views.py

urlpatterns = [
 path('predict/', predict_device_action, name='predict_device_action'),
    path('history/<str:device_type>/',device_history, name='device_history'),
    path('device_history/<str:device_type>/', device_history, name='device_history_alt'),
]