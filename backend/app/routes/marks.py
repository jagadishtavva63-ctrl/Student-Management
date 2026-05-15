from flask import Blueprint, request, jsonify
from app.models import Mark, Student, db
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt

marks_bp = Blueprint('marks', __name__)

def is_admin():
    claims = get_jwt()
    return claims.get('role') == 'admin'

@marks_bp.route('/', methods=['GET'])
@jwt_required()
def get_marks():
    student_id = request.args.get('student_id', type=int)
    identity = get_jwt_identity()

    if not is_admin() and get_jwt().get('role') == 'student':
        student = Student.query.filter_by(user_id=get_jwt_identity()).first()
        if not student:
            return jsonify({'message': 'Student profile not found'}), 404
        student_id = student.id
        
    query = Mark.query
    if student_id:
        query = query.filter_by(student_id=student_id)
        
    marks = [mark.to_dict() for mark in query.order_by(Mark.semester.desc()).all()]
    return jsonify(marks), 200

@marks_bp.route('/', methods=['POST'])
@jwt_required()
def add_mark():
    if not is_admin():
        return jsonify({'message': 'Unauthorized'}), 403
        
    data = request.get_json()
    student_id = data.get('student_id')
    semester = data.get('semester')
    subject = data.get('subject')
    marks_obtained = data.get('marks_obtained')
    total_marks = data.get('total_marks')
    grade = data.get('grade')
    
    if student_id is None or semester is None or not subject or marks_obtained is None or total_marks is None:
        return jsonify({'message': 'Missing required fields: student_id, semester, subject, marks_obtained, total_marks'}), 400
        
    new_mark = Mark(
        student_id=student_id,
        semester=semester,
        subject=subject,
        marks_obtained=marks_obtained,
        total_marks=total_marks,
        grade=grade
    )
    
    db.session.add(new_mark)
    db.session.commit()
    return jsonify(new_mark.to_dict()), 201

@marks_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_mark(id):
    if not is_admin():
        return jsonify({'message': 'Unauthorized'}), 403
        
    mark = Mark.query.get_or_404(id)
    data = request.get_json()
    
    mark.marks_obtained = data.get('marks_obtained', mark.marks_obtained)
    mark.total_marks = data.get('total_marks', mark.total_marks)
    mark.grade = data.get('grade', mark.grade)
    
    db.session.commit()
    return jsonify(mark.to_dict()), 200

@marks_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_mark(id):
    if not is_admin():
        return jsonify({'message': 'Unauthorized'}), 403
        
    mark = Mark.query.get_or_404(id)
    db.session.delete(mark)
    db.session.commit()
    return jsonify({'message': 'Mark deleted successfully'}), 200
