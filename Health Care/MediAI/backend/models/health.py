from datetime import datetime
import json
from database import db

class HealthTrack(db.Model):
    __tablename__ = 'health_tracks'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    date = db.Column(db.String(10), nullable=False)  # Format YYYY-MM-DD
    
    water_intake = db.Column(db.Integer, default=0)       # in ml
    sleep_hours = db.Column(db.Float, default=0.0)       # in hours
    exercise_minutes = db.Column(db.Integer, default=0)   # in minutes
    weight = db.Column(db.Float, default=0.0)             # in kg
    daily_goals = db.Column(db.Text, nullable=True)       # Store JSON string of goals e.g. {"water": 2000, "sleep": 8, "exercise": 30}

    __table_args__ = (
        db.UniqueConstraint('user_id', 'date', name='_user_date_uc'),
    )

    def set_goals(self, goals_dict):
        self.daily_goals = json.dumps(goals_dict)

    def get_goals(self):
        if self.daily_goals:
            try:
                return json.loads(self.daily_goals)
            except Exception:
                return {"water": 2500, "sleep": 8.0, "exercise": 30}
        return {"water": 2500, "sleep": 8.0, "exercise": 30}

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "date": self.date,
            "water_intake": self.water_intake,
            "sleep_hours": self.sleep_hours,
            "exercise_minutes": self.exercise_minutes,
            "weight": self.weight,
            "goals": self.get_goals()
        }


class MedicalHistory(db.Model):
    __tablename__ = 'medical_histories'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    type = db.Column(db.String(50), nullable=False)  # 'symptom', 'diet', 'chat', 'report'
    title = db.Column(db.String(255), nullable=False)
    
    input_data = db.Column(db.Text, nullable=True)   # JSON structure of parameters inputted
    result_data = db.Column(db.Text, nullable=False)  # Markdown text response from AI or Chat history JSON
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_input(self, data):
        self.input_data = json.dumps(data)

    def get_input(self):
        if self.input_data:
            try:
                return json.loads(self.input_data)
            except Exception:
                return self.input_data
        return {}

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "type": self.type,
            "title": self.title,
            "input": self.get_input(),
            "result": self.result_data,
            "created_at": self.created_at.isoformat()
        }
