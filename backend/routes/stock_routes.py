from flask import Blueprint, request, jsonify
from services.data_fetcher import DataFetcher
from services.prediction_service import PredictionService
from database.db_manager import DBManager, Feedback
from database import db

stock_bp = Blueprint('stocks', __name__)
data_fetcher = DataFetcher()
prediction_service = PredictionService()

@stock_bp.route('/search', methods=['GET'])
def search_stocks():
    """Search for stocks by name or symbol"""
    query = request.args.get('q', '')
    if not query:
        return jsonify({'error': 'Query parameter required'}), 400
    
    results = data_fetcher.search_stocks(query)
    return jsonify({'results': results})

@stock_bp.route('/<symbol>/info', methods=['GET'])
def get_stock_info(symbol):
    """Get stock information"""
    try:
        info = data_fetcher.get_stock_info(symbol.upper())
        return jsonify(info)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@stock_bp.route('/<symbol>/realtime', methods=['GET'])
def get_realtime_data(symbol):
    """Get real-time stock data"""
    try:
        data = data_fetcher.fetch_realtime_data(symbol.upper())
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@stock_bp.route('/<symbol>/historical', methods=['GET'])
def get_historical_data(symbol):
    """Get historical stock data"""
    try:
        period = request.args.get('period', '5y')
        data = prediction_service.get_historical_data(symbol.upper(), period)
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@stock_bp.route('/feedback', methods=['POST'])
def submit_feedback():
    """Submit user feedback"""
    try:
        data = request.json
        feedback = DBManager.save_feedback(
            symbol=data.get('symbol'),
            rating=data.get('rating'),
            comment=data.get('comment'),
            email=data.get('email')
        )
        return jsonify({
            'message': 'Feedback submitted successfully',
            'feedback': feedback.to_dict()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500