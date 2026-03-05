from flask import Flask, jsonify
from flask_cors import CORS
from database import db
from routes.stock_routes import stock_bp
from routes.prediction_routes import prediction_bp
from config import Config
import os

def create_app():
    """Create and configure the Flask application"""
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Initialize extensions
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    db.init_app(app)
    Config.init_app(app)
    
    # Register blueprints
    app.register_blueprint(stock_bp, url_prefix='/api/stocks')
    app.register_blueprint(prediction_bp, url_prefix='/api/predictions')
    
    # Create database tables
    with app.app_context():
        db.create_all()
    
    # Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'message': 'FORTEL Stock Prediction API is running'
        })
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Resource not found'}), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': 'Internal server error'}), 500
    
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5000)