import os
from datetime import timedelta

class Config:
    """Application configuration"""
    
    # Flask settings
    SECRET_KEY = os.environ.get('SECRET_KEY', 'fortel-secret-key-2024')
    DEBUG = os.environ.get('DEBUG', True)
    
    # Database settings
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        'DATABASE_URL', 
        'sqlite:///fortel_stocks.db'
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Model settings
    SEQUENCE_LENGTH = 60  # Days of historical data for prediction
    PREDICTION_DAYS = 30  # Days to predict
    EPOCHS = 50
    BATCH_SIZE = 32
    
    # Data settings
    HISTORICAL_YEARS = 5
    
    # Cache settings
    CACHE_TIMEOUT = timedelta(hours=1)
    
    # Model paths
    MODEL_DIR = os.path.join(os.path.dirname(__file__), 'saved_models')
    
    @staticmethod
    def init_app(app):
        os.makedirs(Config.MODEL_DIR, exist_ok=True)