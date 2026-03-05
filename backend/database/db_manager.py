from datetime import datetime
from database import db

class StockData(db.Model):
    """Model for storing historical stock data"""
    __tablename__ = 'stock_data'
    
    id = db.Column(db.Integer, primary_key=True)
    symbol = db.Column(db.String(10), nullable=False, index=True)
    date = db.Column(db.Date, nullable=False)
    open_price = db.Column(db.Float, nullable=False)
    high_price = db.Column(db.Float, nullable=False)
    low_price = db.Column(db.Float, nullable=False)
    close_price = db.Column(db.Float, nullable=False)
    adj_close = db.Column(db.Float, nullable=False)
    volume = db.Column(db.BigInteger, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    __table_args__ = (
        db.UniqueConstraint('symbol', 'date', name='unique_stock_date'),
    )
    
    def to_dict(self):
        return {
            'id': self.id,
            'symbol': self.symbol,
            'date': self.date.isoformat(),
            'open': self.open_price,
            'high': self.high_price,
            'low': self.low_price,
            'close': self.close_price,
            'adj_close': self.adj_close,
            'volume': self.volume
        }


class Prediction(db.Model):
    """Model for storing predictions"""
    __tablename__ = 'predictions'
    
    id = db.Column(db.Integer, primary_key=True)
    symbol = db.Column(db.String(10), nullable=False, index=True)
    model_type = db.Column(db.String(10), nullable=False)  # 'LSTM' or 'GRU'
    prediction_date = db.Column(db.Date, nullable=False)
    predicted_price = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'symbol': self.symbol,
            'model_type': self.model_type,
            'prediction_date': self.prediction_date.isoformat(),
            'predicted_price': self.predicted_price,
            'created_at': self.created_at.isoformat()
        }


class ModelMetrics(db.Model):
    """Model for storing model performance metrics"""
    __tablename__ = 'model_metrics'
    
    id = db.Column(db.Integer, primary_key=True)
    symbol = db.Column(db.String(10), nullable=False)
    model_type = db.Column(db.String(10), nullable=False)
    rmse = db.Column(db.Float, nullable=False)
    mae = db.Column(db.Float, nullable=False)
    mape = db.Column(db.Float, nullable=False)
    r2_score = db.Column(db.Float, nullable=False)
    training_date = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'symbol': self.symbol,
            'model_type': self.model_type,
            'rmse': self.rmse,
            'mae': self.mae,
            'mape': self.mape,
            'r2_score': self.r2_score,
            'training_date': self.training_date.isoformat()
        }


class Feedback(db.Model):
    """Model for storing user feedback"""
    __tablename__ = 'feedback'
    
    id = db.Column(db.Integer, primary_key=True)
    symbol = db.Column(db.String(10), nullable=False)
    user_email = db.Column(db.String(100))
    rating = db.Column(db.Integer, nullable=False)
    comment = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'symbol': self.symbol,
            'user_email': self.user_email,
            'rating': self.rating,
            'comment': self.comment,
            'created_at': self.created_at.isoformat()
        }


class DBManager:
    """Database manager for CRUD operations"""
    
    @staticmethod
    def save_stock_data(symbol, df):
        """Save stock data to database"""
        for index, row in df.iterrows():
            existing = StockData.query.filter_by(
                symbol=symbol, 
                date=index.date()
            ).first()
            
            if not existing:
                stock_data = StockData(
                    symbol=symbol,
                    date=index.date(),
                    open_price=row['Open'],
                    high_price=row['High'],
                    low_price=row['Low'],
                    close_price=row['Close'],
                    adj_close=row['Adj Close'],
                    volume=int(row['Volume'])
                )
                db.session.add(stock_data)
        
        db.session.commit()
    
    @staticmethod
    def get_stock_data(symbol, start_date=None, end_date=None):
        """Retrieve stock data from database"""
        query = StockData.query.filter_by(symbol=symbol)
        
        if start_date:
            query = query.filter(StockData.date >= start_date)
        if end_date:
            query = query.filter(StockData.date <= end_date)
        
        return query.order_by(StockData.date).all()
    
    @staticmethod
    def save_predictions(symbol, model_type, predictions):
        """Save predictions to database"""
        for pred in predictions:
            prediction = Prediction(
                symbol=symbol,
                model_type=model_type,
                prediction_date=pred['date'],
                predicted_price=pred['price']
            )
            db.session.add(prediction)
        
        db.session.commit()
    
    @staticmethod
    def save_model_metrics(symbol, model_type, metrics):
        """Save model metrics to database"""
        model_metrics = ModelMetrics(
            symbol=symbol,
            model_type=model_type,
            rmse=metrics['rmse'],
            mae=metrics['mae'],
            mape=metrics['mape'],
            r2_score=metrics['r2_score']
        )
        db.session.add(model_metrics)
        db.session.commit()
    
    @staticmethod
    def save_feedback(symbol, rating, comment, email=None):
        """Save user feedback"""
        feedback = Feedback(
            symbol=symbol,
            user_email=email,
            rating=rating,
            comment=comment
        )
        db.session.add(feedback)
        db.session.commit()
        return feedback