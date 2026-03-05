import os
import numpy as np
from datetime import datetime, timedelta
from models.lstm_model import LSTMModel
from models.gru_model import GRUModel
from models.data_processor import DataProcessor
from services.data_fetcher import DataFetcher
from database.db_manager import DBManager, ModelMetrics
from config import Config

class PredictionService:
    """Service for managing predictions"""
    
    def __init__(self):
        self.data_fetcher = DataFetcher(historical_years=Config.HISTORICAL_YEARS)
        self.models = {}
        self.processors = {}
    
    def train_models(self, symbol, epochs=None, batch_size=None):
        """
        Train both LSTM and GRU models for a stock
        
        Args:
            symbol: Stock ticker symbol
            epochs: Number of training epochs
            batch_size: Batch size for training
        
        Returns:
            Dictionary with training results
        """
        epochs = epochs or Config.EPOCHS
        batch_size = batch_size or Config.BATCH_SIZE
        
        # Fetch historical data
        df = self.data_fetcher.fetch_historical_data(symbol)
        
        # Initialize processor
        processor = DataProcessor(sequence_length=Config.SEQUENCE_LENGTH)
        
        # Prepare data using only Close price for simplicity
        X_train, X_test, y_train, y_test = processor.prepare_data(
            df, 
            feature_columns=['Close'],
            target_column='Close'
        )
        
        results = {}
        
        # Train LSTM model
        lstm_model = LSTMModel(
            sequence_length=Config.SEQUENCE_LENGTH,
            n_features=1
        )
        lstm_model.build_model()
        
        lstm_model_path = os.path.join(Config.MODEL_DIR, f'{symbol}_lstm.h5')
        lstm_scaler_path = os.path.join(Config.MODEL_DIR, f'{symbol}_lstm_scaler.pkl')
        
        lstm_model.train(
            X_train, y_train,
            epochs=epochs,
            batch_size=batch_size,
            model_path=lstm_model_path
        )
        
        # Evaluate LSTM
        lstm_metrics = lstm_model.evaluate(X_test, y_test, processor.scaler)
        lstm_model.save(lstm_model_path, lstm_scaler_path, processor)
        
        results['lstm'] = {
            'metrics': lstm_metrics,
            'model_path': lstm_model_path
        }
        
        # Train GRU model
        gru_model = GRUModel(
            sequence_length=Config.SEQUENCE_LENGTH,
            n_features=1
        )
        gru_model.build_model()
        
        gru_model_path = os.path.join(Config.MODEL_DIR, f'{symbol}_gru.h5')
        gru_scaler_path = os.path.join(Config.MODEL_DIR, f'{symbol}_gru_scaler.pkl')
        
        gru_model.train(
            X_train, y_train,
            epochs=epochs,
            batch_size=batch_size,
            model_path=gru_model_path
        )
        
        # Evaluate GRU
        gru_metrics = gru_model.evaluate(X_test, y_test, processor.scaler)
        gru_model.save(gru_model_path, gru_scaler_path, processor)
        
        results['gru'] = {
            'metrics': gru_metrics,
            'model_path': gru_model_path
        }
        
        # Cache models and processor
        self.models[f'{symbol}_lstm'] = lstm_model
        self.models[f'{symbol}_gru'] = gru_model
        self.processors[symbol] = processor
        
        return results
    
    def predict(self, symbol, model_type='lstm', n_days=30):
        """
        Make predictions for a stock
        
        Args:
            symbol: Stock ticker symbol
            model_type: 'lstm' or 'gru'
            n_days: Number of days to predict
        
        Returns:
            Dictionary with predictions
        """
        model_key = f'{symbol}_{model_type}'
        
        # Check if model is cached
        if model_key not in self.models:
            # Load model
            model_path = os.path.join(Config.MODEL_DIR, f'{symbol}_{model_type}.h5')
            scaler_path = os.path.join(Config.MODEL_DIR, f'{symbol}_{model_type}_scaler.pkl')
            
            if not os.path.exists(model_path):
                raise ValueError(f"Model not found for {symbol}. Please train the model first.")
            
            if model_type == 'lstm':
                model = LSTMModel(sequence_length=Config.SEQUENCE_LENGTH)
            else:
                model = GRUModel(sequence_length=Config.SEQUENCE_LENGTH)
            
            scaler_data = model.load(model_path, scaler_path)
            self.models[model_key] = model
            
            # Create processor with loaded scaler
            processor = DataProcessor(sequence_length=Config.SEQUENCE_LENGTH)
            if scaler_data:
                processor.scaler = scaler_data['scaler']
                processor.feature_scaler = scaler_data['feature_scaler']
            self.processors[symbol] = processor
        
        model = self.models[model_key]
        processor = self.processors[symbol]
        
        # Fetch recent data
        df = self.data_fetcher.fetch_historical_data(symbol, period='6mo')
        
        # Prepare data for prediction
        last_sequence = df['Close'].values[-Config.SEQUENCE_LENGTH:]
        last_sequence_scaled = processor.scaler.transform(last_sequence.reshape(-1, 1))
        
        # Make predictions
        predictions = model.predict_future(
            last_sequence_scaled,
            n_days,
            processor.scaler
        )
        
        # Generate prediction dates
        last_date = df.index[-1]
        prediction_dates = []
        current_date = last_date
        
        for _ in range(n_days):
            current_date = current_date + timedelta(days=1)
            # Skip weekends
            while current_date.weekday() >= 5:
                current_date = current_date + timedelta(days=1)
            prediction_dates.append(current_date.strftime('%Y-%m-%d'))
        
        return {
            'symbol': symbol,
            'model_type': model_type.upper(),
            'predictions': [
                {
                    'date': date,
                    'price': float(price)
                }
                for date, price in zip(prediction_dates, predictions)
            ],
            'last_actual_price': float(df['Close'].iloc[-1]),
            'last_actual_date': df.index[-1].strftime('%Y-%m-%d')
        }
    
    def get_historical_data(self, symbol, period='5y'):
        """Get historical data for visualization"""
        df = self.data_fetcher.fetch_historical_data(symbol, period=period)
        
        return {
            'symbol': symbol,
            'data': [
                {
                    'date': index.strftime('%Y-%m-%d'),
                    'open': float(row['Open']),
                    'high': float(row['High']),
                    'low': float(row['Low']),
                    'close': float(row['Close']),
                    'volume': int(row['Volume'])
                }
                for index, row in df.iterrows()
            ]
        }
    
    def compare_models(self, symbol):
        """
        Compare LSTM and GRU predictions
        
        Args:
            symbol: Stock ticker symbol
        
        Returns:
            Dictionary with comparison data
        """
        lstm_predictions = self.predict(symbol, 'lstm', n_days=30)
        gru_predictions = self.predict(symbol, 'gru', n_days=30)
        
        return {
            'symbol': symbol,
            'lstm': lstm_predictions,
            'gru': gru_predictions,
            'comparison': [
                {
                    'date': lstm_pred['date'],
                    'lstm_price': lstm_pred['price'],
                    'gru_price': gru_pred['price'],
                    'difference': abs(lstm_pred['price'] - gru_pred['price'])
                }
                for lstm_pred, gru_pred in zip(
                    lstm_predictions['predictions'],
                    gru_predictions['predictions']
                )
            ]
        }