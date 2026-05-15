from flask import Blueprint, jsonify
from app.models import Student, Attendance, Fee, db
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_dashboard_stats():
    identity = get_jwt_identity()
    
    if get_jwt().get('role') == 'admin':
        total_students = Student.query.count()
        
        # Calculate fee stats
        total_fees_expected = db.session.query(db.func.sum(Fee.amount_due)).scalar() or 0
        total_fees_collected = db.session.query(db.func.sum(Fee.amount_paid)).scalar() or 0
        pending_fees = total_fees_expected - total_fees_collected
        
        # Simple attendance stats (for today or overall)
        total_attendances = Attendance.query.count()
        present_count = Attendance.query.filter_by(status='Present').count()
        attendance_percentage = (present_count / total_attendances * 100) if total_attendances > 0 else 0
        
        return jsonify({
            'total_students': total_students,
            'total_fees_collected': total_fees_collected,
            'pending_fees': pending_fees,
            'attendance_percentage': round(attendance_percentage, 2)
        }), 200
        
    else:
        # Student stats
        student = Student.query.filter_by(user_id=get_jwt_identity()).first()
        if not student:
            return jsonify({'message': 'Student profile not found'}), 404
            
        student_id = student.id
        
        my_total_fees = db.session.query(db.func.sum(Fee.amount_due)).filter_by(student_id=student_id).scalar() or 0
        my_paid_fees = db.session.query(db.func.sum(Fee.amount_paid)).filter_by(student_id=student_id).scalar() or 0
        my_pending = my_total_fees - my_paid_fees
        
        my_total_attendance = Attendance.query.filter_by(student_id=student_id).count()
        my_present = Attendance.query.filter_by(student_id=student_id, status='Present').count()
        my_attendance_percentage = (my_present / my_total_attendance * 100) if my_total_attendance > 0 else 0
        
        return jsonify({
            'my_pending_fees': my_pending,
            'my_attendance_percentage': round(my_attendance_percentage, 2)
        }), 200
