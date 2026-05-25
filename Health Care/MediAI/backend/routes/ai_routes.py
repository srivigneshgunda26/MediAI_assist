from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import User
from models.health import MedicalHistory
from services.ai_service import AIService
from database import db
import json

ai_bp = Blueprint('ai', __name__)

def get_unified_context(user_id):
    from models.health import HealthTrack
    from datetime import datetime
    
    user = User.query.get(user_id)
    if not user:
        return ""
        
    context_lines = []
    
    # 1. Physical details
    context_lines.append("## Patient Physical Details")
    context_lines.append(f"- Name: {user.name}")
    context_lines.append(f"- Age: {user.age if user.age else 'Not specified'}")
    context_lines.append(f"- Gender: {user.gender if user.gender else 'Not specified'}")
    context_lines.append(f"- Height: {user.height if user.height else 'Not specified'} cm")
    context_lines.append(f"- Weight: {user.weight if user.weight else 'Not specified'} kg")
    context_lines.append(f"- Chronic History/Allergies: {user.medical_history if user.medical_history else 'None reported'}")
    
    # 2. Today's stats
    today_str = datetime.utcnow().strftime('%Y-%m-%d')
    today_track = HealthTrack.query.filter_by(user_id=user_id, date=today_str).first()
    if today_track:
        context_lines.append("## Today's Logged Fitness Stats")
        context_lines.append(f"- Water Intake: {today_track.water_intake} ml")
        context_lines.append(f"- Sleep Hours: {today_track.sleep_hours} hrs")
        context_lines.append(f"- Workout Duration: {today_track.exercise_minutes} mins")
        context_lines.append(f"- Weight Tracked: {today_track.weight} kg")
    else:
        context_lines.append("## Today's Logged Fitness Stats\n- No fitness metrics logged yet for today.")
        
    # 3. Past options logs
    recent_logs = MedicalHistory.query.filter_by(user_id=user_id).order_by(MedicalHistory.created_at.desc()).limit(6).all()
    past_actions = []
    for log in recent_logs:
        if log.type != 'chat':
            past_actions.append(f"- [{log.type.upper()} generated on {log.created_at.strftime('%Y-%m-%d')}]: Title: {log.title}")
            
    if past_actions:
        context_lines.append("## Recent Clinical Records (from other options in MediAI)")
        context_lines.extend(past_actions)
    else:
        context_lines.append("## Recent Clinical Records\n- No other diagnoses logs or wellness plans recorded yet.")
        
    return "\n\n".join(context_lines)

@ai_bp.route('/analyze-symptoms', methods=['POST'])
@jwt_required()
def analyze_symptoms():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    data = request.get_json() or {}
    symptoms = data.get('symptoms')
    
    if not symptoms:
        return jsonify({"error": "Symptom description is required"}), 400
        
    # Use provided factors, otherwise pull from User profile
    age = data.get('age') or user.age
    gender = data.get('gender') or user.gender
    medical_history = data.get('medical_history') or user.medical_history
    model = data.get('model', 'google/gemini-2.5-flash')

    try:
        patient_context = get_unified_context(user.id)
        analysis_result = AIService.analyze_symptoms(
            symptoms=symptoms,
            age=age,
            gender=gender,
            medical_history=medical_history,
            model=model,
            patient_context=patient_context
        )
        
        # Save to history
        history = MedicalHistory(
            user_id=user.id,
            type='symptom',
            title=f"Symptom Analysis: {symptoms[:35]}...",
        )
        history.set_input({
            "symptoms": symptoms,
            "age": age,
            "gender": gender,
            "medical_history": medical_history
        })
        history.result_data = analysis_result
        
        db.session.add(history)
        db.session.commit()
        
        return jsonify({
            "analysis": analysis_result,
            "history_item": history.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Symptom analysis failed: {str(e)}"}), 500


@ai_bp.route('/health-chat', methods=['POST'])
@jwt_required()
def health_chat():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    data = request.get_json() or {}
    message = data.get('message')
    chat_history = data.get('history', [])  # List of dicts [{"role": "user", "content": "..."}, ...]
    chat_id = data.get('chat_id')  # If resuming/saving a specific conversation
    model = data.get('model', 'google/gemini-2.5-flash')
    
    if not message:
        return jsonify({"error": "Message is required"}), 400
        
    try:
        # Fetch unified cross-option clinical and tracker context
        unified_context = get_unified_context(user.id)
        
        user_profile = {
            "name": user.name,
            "age": user.age,
            "gender": user.gender,
            "medical_history": user.medical_history,
            "unified_context": unified_context
        }
        
        assistant_response = AIService.health_chat(
            history=chat_history,
            user_message=message,
            user_profile=user_profile,
            model=model
        )
        
        # Format updated history block to save
        updated_history = list(chat_history)
        updated_history.append({"role": "user", "content": message})
        updated_history.append({"role": "assistant", "content": assistant_response})
        
        history_item = None
        if chat_id:
            # Update existing chat history
            history_item = MedicalHistory.query.filter_by(id=chat_id, user_id=user.id).first()
            if history_item:
                history_item.result_data = json.dumps(updated_history)
                history_item.title = f"Chat: {message[:35]}..."
        
        if not history_item:
            # Create a new history entry
            history_item = MedicalHistory(
                user_id=user.id,
                type='chat',
                title=f"Chat: {message[:35]}...",
                result_data=json.dumps(updated_history)
            )
            history_item.set_input({"initial_message": message})
            db.session.add(history_item)
            
        db.session.commit()
        
        return jsonify({
            "response": assistant_response,
            "chat_id": history_item.id,
            "history_item": history_item.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Chatbot conversation failed: {str(e)}"}), 500


@ai_bp.route('/generate-diet', methods=['POST'])
@jwt_required()
def generate_diet():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    data = request.get_json() or {}
    
    # Pull from body or fallback to User statistics
    height = data.get('height') or user.height
    weight = data.get('weight') or user.weight
    age = data.get('age') or user.age
    fitness_goal = data.get('fitness_goal')
    food_preferences = data.get('food_preferences', '')
    model = data.get('model', 'google/gemini-2.5-flash')
    
    if not height or not weight or not age or not fitness_goal:
        return jsonify({"error": "Missing profile details. Provide height, weight, age, and fitness_goal."}), 400
        
    try:
        patient_context = get_unified_context(user.id)
        diet_plan = AIService.generate_diet(
            height=height,
            weight=weight,
            age=age,
            fitness_goal=fitness_goal,
            food_preferences=food_preferences,
            model=model,
            patient_context=patient_context
        )
        
        # Save to history
        history = MedicalHistory(
            user_id=user.id,
            type='diet',
            title=f"Diet Plan: {fitness_goal}",
            result_data=diet_plan
        )
        history.set_input({
            "height": height,
            "weight": weight,
            "age": age,
            "fitness_goal": fitness_goal,
            "food_preferences": food_preferences
        })
        
        db.session.add(history)
        db.session.commit()
        
        return jsonify({
            "diet_plan": diet_plan,
            "history_item": history.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Diet planning generation failed: {str(e)}"}), 500


@ai_bp.route('/analyze-report', methods=['POST'])
@jwt_required()
def analyze_report():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({"error": "User not found"}), 404
        
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "Empty filename uploaded"}), 400
        
    filename = file.filename
    mime_type = file.mimetype
    file_bytes = file.read()
    model = request.form.get('model', 'google/gemini-2.5-flash')
    
    try:
        patient_context = get_unified_context(user.id)
        analysis_result = AIService.analyze_report(
            file_bytes=file_bytes,
            filename=filename,
            mime_type=mime_type,
            model=model,
            patient_context=patient_context
        )
        
        # Save to history
        history = MedicalHistory(
            user_id=user.id,
            type='report',
            title=f"Report Analysis: {filename}",
            result_data=analysis_result
        )
        history.set_input({
            "filename": filename,
            "mime_type": mime_type,
            "file_size": len(file_bytes)
        })
        
        db.session.add(history)
        db.session.commit()
        
        return jsonify({
            "analysis": analysis_result,
            "history_item": history.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Report parsing failed: {str(e)}"}), 500


@ai_bp.route('/history', methods=['GET'])
@jwt_required()
def get_history():
    user_id = get_jwt_identity()
    
    # Optional filtering by type
    history_type = request.args.get('type')
    
    query = MedicalHistory.query.filter_by(user_id=int(user_id))
    if history_type:
        query = query.filter_by(type=history_type)
        
    histories = query.order_by(MedicalHistory.created_at.desc()).all()
    
    return jsonify([h.to_dict() for h in histories]), 200


@ai_bp.route('/history/<int:history_id>', methods=['DELETE'])
@jwt_required()
def delete_history(history_id):
    user_id = get_jwt_identity()
    
    history_item = MedicalHistory.query.filter_by(id=history_id, user_id=int(user_id)).first()
    if not history_item:
        return jsonify({"error": "History record not found"}), 404
        
    try:
        db.session.delete(history_item)
        db.session.commit()
        return jsonify({"message": "History record deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to delete history record: {str(e)}"}), 500
