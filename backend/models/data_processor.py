import numpy as np
import pandas as pd
from sklearn.preprocessing import MinMaxScaler
from sklearn.model_selection import train_test_split

class DataProcessor:
    """Data preprocessing for LSTM and GRU models"""
    
    def __init__(self, sequence_length=60):
        self.sequence_length = sequence_length
        self.scaler = MinMaxScaler(feature_range=(0, 1))
        self.feature_scaler = MinMaxScaler(feature_range=(0, 1))
    
    def prepare_data(self, df, feature_columns=None, target_column='Close'):
        """
        Prepare data for training
        
        Args:
            df: DataFrame with stock data
            feature_columns: List of columns to use as features
            target_column: Column to predict
        
        Returns:
            X_train, X_test, y_train, y_test, scaler
        """
        if feature_columns is None:
            feature_columns = ['Close']
        
        # Extract features and target
        features = df[feature_columns].values
        target = df[target_column].values.reshape(-1, 1)
        
        # Scale the data
        scaled_features = self.feature_scaler.fit_transform(features)
        scaled_target = self.scaler.fit_transform(target)
        
        # Create sequences
        X, y = self._create_sequences(scaled_features, scaled_target)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, shuffle=False
        )
        
        return X_train, X_test, y_train, y_test
    
    def prepare_data_for_prediction(self, df, feature_columns=None):
        """
        Prepare recent data for making predictions
        
        Args:
            df: DataFrame with stock data
            feature_columns: List of columns to use as features
        
        Returns:
            Scaled sequence ready for prediction
        """
        if feature_columns is None:
            feature_columns = ['Close']
        
        # Get the last sequence_length days
        recent_data = df[feature_columns].values[-self.sequence_length:]
        
        # Scale the data
        scaled_data = self.feature_scaler.transform(recent_data)
        
        # Reshape for model input
        X = scaled_data.reshape(1, self.sequence_length, len(feature_columns))
        
        return X
    
    def _create_sequences(self, features, target):
        """Create sequences for time series prediction"""
        X, y = [], []
        
        for i in range(self.sequence_length, len(features)):
            X.append(features[i-self.sequence_length:i])
            y.append(target[i])
        
        return np.array(X), np.array(y)
    
    def inverse_transform(self, scaled_data):
        """Convert scaled predictions back to original scale"""
        return self.scaler.inverse_transform(scaled_data)
    
    def get_feature_names(self):
        """Get list of feature names used"""
        return ['Close', 'Volume', 'SMA_20', 'SMA_50', 'RSI', 'MACD']