import numpy as np
import os
from tensorflow.keras.models import Sequential, load_model
from tensorflow.keras.layers import LSTM, Dense, Dropout, BatchNormalization
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
from tensorflow.keras.optimizers import Adam
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import joblib

class LSTMModel:
    """LSTM model for stock price prediction"""
    
    def __init__(self, sequence_length=60, n_features=1):
        self.sequence_length = sequence_length
        self.n_features = n_features
        self.model = None
        self.history = None
    
    def build_model(self, units=[128, 64, 32], dropout_rate=0.2):
        """
        Build LSTM model architecture
        
        Args:
            units: List of units for each LSTM layer
            dropout_rate: Dropout rate for regularization
        """
        self.model = Sequential([
            # First LSTM layer
            LSTM(units[0], return_sequences=True, 
                 input_shape=(self.sequence_length, self.n_features)),
            BatchNormalization(),
            Dropout(dropout_rate),
            
            # Second LSTM layer
            LSTM(units[1], return_sequences=True),
            BatchNormalization(),
            Dropout(dropout_rate),
            
            # Third LSTM layer
            LSTM(units[2], return_sequences=False),
            BatchNormalization(),
            Dropout(dropout_rate),
            
            # Dense layers
            Dense(32, activation='relu'),
            Dense(16, activation='relu'),
            Dense(1)
        ])
        
        optimizer = Adam(learning_rate=0.001)
        self.model.compile(optimizer=optimizer, loss='mse', metrics=['mae'])
        
        return self.model
    
    def train(self, X_train, y_train, X_val=None, y_val=None, 
              epochs=50, batch_size=32, model_path=None):
        """
        Train the LSTM model
        
        Args:
            X_train: Training features
            y_train: Training targets
            X_val: Validation features (optional)
            y_val: Validation targets (optional)
            epochs: Number of training epochs
            batch_size: Batch size for training
            model_path: Path to save the best model
        
        Returns:
            Training history
        """
        callbacks = [
            EarlyStopping(
                monitor='val_loss' if X_val is not None else 'loss',
                patience=10,
                restore_best_weights=True
            ),
            ReduceLROnPlateau(
                monitor='val_loss' if X_val is not None else 'loss',
                factor=0.5,
                patience=5,
                min_lr=0.0001
            )
        ]
        
        if model_path:
            callbacks.append(
                ModelCheckpoint(
                    model_path,
                    monitor='val_loss' if X_val is not None else 'loss',
                    save_best_only=True
                )
            )
        
        validation_data = (X_val, y_val) if X_val is not None else None
        
        self.history = self.model.fit(
            X_train, y_train,
            epochs=epochs,
            batch_size=batch_size,
            validation_data=validation_data,
            validation_split=0.1 if validation_data is None else 0,
            callbacks=callbacks,
            verbose=1
        )
        
        return self.history
    
    def predict(self, X):
        """Make predictions"""
        return self.model.predict(X, verbose=0)
    
    def predict_future(self, last_sequence, n_days, scaler):
        """
        Predict future stock prices
        
        Args:
            last_sequence: Last sequence of data
            n_days: Number of days to predict
            scaler: Scaler for inverse transformation
        
        Returns:
            Array of predicted prices
        """
        predictions = []
        current_sequence = last_sequence.copy()
        
        for _ in range(n_days):
            # Predict next day
            pred = self.model.predict(current_sequence.reshape(1, self.sequence_length, -1), verbose=0)
            predictions.append(pred[0, 0])
            
            # Update sequence
            if current_sequence.shape[-1] == 1:
                new_row = pred[0]
            else:
                new_row = np.zeros((1, current_sequence.shape[-1]))
                new_row[0, 0] = pred[0, 0]
            
            current_sequence = np.vstack([current_sequence[1:], new_row])
        
        # Inverse transform predictions
        predictions = np.array(predictions).reshape(-1, 1)
        predictions = scaler.inverse_transform(predictions)
        
        return predictions.flatten()
    
    def evaluate(self, X_test, y_test, scaler):
        """
        Evaluate model performance
        
        Args:
            X_test: Test features
            y_test: Test targets
            scaler: Scaler for inverse transformation
        
        Returns:
            Dictionary of metrics
        """
        predictions = self.predict(X_test)
        
        # Inverse transform
        predictions = scaler.inverse_transform(predictions)
        y_test_actual = scaler.inverse_transform(y_test)
        
        # Calculate metrics
        rmse = np.sqrt(mean_squared_error(y_test_actual, predictions))
        mae = mean_absolute_error(y_test_actual, predictions)
        mape = np.mean(np.abs((y_test_actual - predictions) / y_test_actual)) * 100
        r2 = r2_score(y_test_actual, predictions)
        
        return {
            'rmse': float(rmse),
            'mae': float(mae),
            'mape': float(mape),
            'r2_score': float(r2),
            'predictions': predictions.flatten().tolist(),
            'actual': y_test_actual.flatten().tolist()
        }
    
    def save(self, model_path, scaler_path=None, processor=None):
        """Save model and scaler"""
        self.model.save(model_path)
        if scaler_path and processor:
            joblib.dump({
                'scaler': processor.scaler,
                'feature_scaler': processor.feature_scaler,
                'sequence_length': processor.sequence_length
            }, scaler_path)
    
    def load(self, model_path, scaler_path=None):
        """Load model and scaler"""
        self.model = load_model(model_path)
        if scaler_path and os.path.exists(scaler_path):
            return joblib.load(scaler_path)
        return None