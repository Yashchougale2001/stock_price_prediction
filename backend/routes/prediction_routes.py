from flask import Blueprint, request, jsonify
from services.prediction_service import PredictionService

prediction_bp = Blueprint('predictions', __name__)
prediction_service = PredictionService()

@prediction_bp.route('/train/<symbol>', methods=['POST'])
def train_models(symbol):
    """Train LSTM and GRU models for a stock"""
    try:
        data = request.json or {}
        epochs = data.get('epochs', 50)
        batch_size = data.get('batch_size', 32)
        
        results = prediction_service.train_models(
            symbol.upper(),
            epochs=epochs,
            batch_size=batch_size
        )
        
        return jsonify({
            'message': f'Models trained successfully for {symbol}',
            'results': {
                'lstm': {
                    'rmse': results['lstm']['metrics']['rmse'],
                    'mae': results['lstm']['metrics']['mae'],
                    'mape': results['lstm']['metrics']['mape'],
                    'r2_score': results['lstm']['metrics']['r2_score']
                },
                'gru': {
                    'rmse': results['gru']['metrics']['rmse'],
                    'mae': results['gru']['metrics']['mae'],
                    'mape': results['gru']['metrics']['mape'],
                    'r2_score': results['gru']['metrics']['r2_score']
                }
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@prediction_bp.route('/predict/<symbol>', methods=['GET'])
def get_predictions(symbol):
    """Get predictions for a stock"""
    try:
        model_type = request.args.get('model', 'lstm').lower()
        n_days = int(request.args.get('days', 30))
        
        if model_type not in ['lstm', 'gru']:
            return jsonify({'error': 'Invalid model type. Use lstm or gru'}), 400
        
        predictions = prediction_service.predict(
            symbol.upper(),
            model_type=model_type,
            n_days=n_days
        )
        
        return jsonify(predictions)
    except ValueError as e:
        return jsonify({'error': str(e)}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@prediction_bp.route('/compare/<symbol>', methods=['GET'])
def compare_models(symbol):
    """Compare LSTM and GRU predictions"""
    try:
        comparison = prediction_service.compare_models(symbol.upper())
        return jsonify(comparison)
    except ValueError as e:
        return jsonify({'error': str(e)}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500