from flask import Blueprint, request, jsonify
from app.models import Attendance, Student, db
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from datetime import datetime

attendance_bp = Blueprint('attendance', __name__)

def is_admin():
    claims = get_jwt()
    return claims.get('role') == 'admin'

@attendance_bp.route('/', methods=['GET'])
@jwt_required()
def get_attendance():
    student_id = request.args.get('student_id', type=int)
    identity = get_jwt_identity()

    if not is_admin() and get_jwt().get('role') == 'student':
        # Find student ID for this user
        student = Student.query.filter_by(user_id=get_jwt_identity()).first()
        if not student:
            return jsonify({'message': 'Student profile not found'}), 404
        student_id = student.id
        
    query = Attendance.query
    if student_id:
        query = query.filter_by(student_id=student_id)
        
    attendances = [att.to_dict() for att in query.order_by(Attendance.date.desc()).all()]
    return jsonify(attendances), 200

@attendance_bp.route('/', methods=['POST'])
@jwt_required()
def mark_attendance():
    if not is_admin():
        return jsonify({'message': 'Unauthorized'}), 403
        
    data = request.get_json()
    student_id = data.get('student_id')
    date_str = data.get('date') # YYYY-MM-DD
    status = data.get('status')
    
    if not student_id or not date_str or not status:
        return jsonify({'message': 'Missing required fields: student_id, date, status'}), 400
        
    try:
        attendance_date = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        return jsonify({'message': 'Invalid date format for date, use YYYY-MM-DD'}), 400
        
    # Check if attendance already exists for this date
    existing = Attendance.query.filter_by(student_id=student_id, date=attendance_date).first()
    if existing:
        existing.status = status
    else:
        new_attendance = Attendance(
            student_id=student_id,
            date=attendance_date,
            status=status
        )
        db.session.add(new_attendance)
        
    db.session.commit()
    return jsonify({'message': 'Attendance marked successfully'}), 201
