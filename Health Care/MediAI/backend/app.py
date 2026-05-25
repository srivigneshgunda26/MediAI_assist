from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from database import db

# Import models to ensure they are registered with SQLAlchemy before table creation
from models.user import User
from models.health import HealthTrack, MedicalHistory

# Import blueprints
from routes.auth import auth_bp
from routes.profile import profile_bp
from routes.tracker import tracker_bp
from routes.ai_routes import ai_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Configure CORS (allow local react frontend and optional production origins)
    CORS(app, resources={r"/*": {"origins": "*"}})
    
    # Initialize DB & JWT
    db.init_app(app)
    jwt = JWTManager(app)
    
    # JWT Custom Error Handlers
    @jwt.expired_token_loader
    def my_expired_token_callback(jwt_header, jwt_payload):
        return jsonify({"error": "Your security token has expired. Please log in again."}), 401

    @jwt.invalid_token_loader
    def my_invalid_token_callback(error_string):
        return jsonify({"error": "Invalid security token. Please log in again."}), 401

    @jwt.unauthorized_loader
    def my_unauthorized_token_callback(error_string):
        return jsonify({"error": "Missing authorization token. Access denied."}), 401

    # Register blueprints directly at root to match specified endpoint definitions
    app.register_blueprint(auth_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(tracker_bp)
    app.register_blueprint(ai_bp)
    
    # Handle global errors
    @app.errorhandler(500)
    def internal_server_error(e):
        return jsonify({"error": "An unexpected internal server error occurred.", "details": str(e)}), 500

    @app.errorhandler(404)
    def page_not_found(e):
        return jsonify({"error": "Resource not found."}), 404
        
    # Auto-create SQLite database tables within application context
    with app.app_context():
        try:
            db.create_all()
            print("SQLite tables successfully initialized/loaded.")
        except Exception as e:
            print(f"Error during SQLite table initialization: {str(e)}")
            
    return app

app = create_app()

if __name__ == '__main__':
    # Start in development mode
    app.run(host='0.0.0.0', port=5000, debug=True)
