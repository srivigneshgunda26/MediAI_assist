from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.health import HealthTrack
from database import db
from datetime import datetime

tracker_bp = Blueprint('tracker', __name__)

@tracker_bp.route('/health-track', methods=['POST'])
@jwt_required()
def log_health():
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    
    date = data.get('date')
    if not date:
        # Default to today in YYYY-MM-DD
        date = datetime.utcnow().strftime('%Y-%m-%d')
        
    # Check if a track already exists for this user and date
    track = HealthTrack.query.filter_by(user_id=int(user_id), date=date).first()
    
    is_new = False
    if not track:
        track = HealthTrack(user_id=int(user_id), date=date)
        is_new = True
        
    # Update fields if provided
    if 'water_intake' in data:
        track.water_intake = data['water_intake']
    if 'sleep_hours' in data:
        track.sleep_hours = float(data['sleep_hours'])
    if 'exercise_minutes' in data:
        track.exercise_minutes = int(data['exercise_minutes'])
    if 'weight' in data:
        track.weight = float(data['weight'])
        
    if 'goals' in data and isinstance(data['goals'], dict):
        track.set_goals(data['goals'])
        
    try:
        if is_new:
            db.session.add(track)
        db.session.commit()
        return jsonify({
            "message": "Health metrics logged successfully",
            "track": track.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to log health tracker details: {str(e)}"}), 500


@tracker_bp.route('/health-track', methods=['GET'])
@jwt_required()
def get_health_tracks():
    user_id = get_jwt_identity()
    
    # Optional single-date filter
    date = request.args.get('date')
    if date:
        track = HealthTrack.query.filter_by(user_id=int(user_id), date=date).first()
        if not track:
            # Return empty skeleton so frontend doesn't break
            return jsonify({
                "date": date,
                "water_intake": 0,
                "sleep_hours": 0.0,
                "exercise_minutes": 0,
                "weight": 0.0,
                "goals": {"water": 2500, "sleep": 8.0, "exercise": 30}
            }), 200
        return jsonify(track.to_dict()), 200
        
    # Otherwise return the last 30 entries (or configured limit) sorted chronologically
    limit = request.args.get('limit', default=7, type=int)
    tracks = HealthTrack.query.filter_by(user_id=int(user_id))\
        .order_by(HealthTrack.date.desc())\
        .limit(limit)\
        .all()
        
    # Reverse so they are chronological
    tracks.reverse()
    
    return jsonify([t.to_dict() for t in tracks]), 200
