from flask import Blueprint, request, jsonify
from app.models import Student, User, db
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from datetime import datetime

students_bp = Blueprint('students', __name__)

# Helper to check if admin
def is_admin():
    claims = get_jwt()
    return claims.get('role') == 'admin'

@students_bp.route('/', methods=['GET'])
@jwt_required()
def get_students():
    # Only admins can list all students, students can only get their own profile via /me equivalent
    if not is_admin():
        return jsonify({'message': 'Unauthorized'}), 403
        
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    search = request.args.get('search', '')

    query = Student.query
    if search:
        query = query.filter(
            (Student.first_name.ilike(f'%{search}%')) | 
            (Student.last_name.ilike(f'%{search}%')) |
            (Student.roll_number.ilike(f'%{search}%'))
        )
        
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    students = [student.to_dict() for student in pagination.items]

    return jsonify({
        'students': students,
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    }), 200

@students_bp.route('/', methods=['POST'])
@jwt_required()
def create_student():
    if not is_admin():
        return jsonify({'message': 'Unauthorized'}), 403

    data = request.get_json()
    
    email = data.get('email')
    password = data.get('password', 'password123') # Default password if not provided
    roll_number = data.get('roll_number')
    first_name = data.get('first_name')
    last_name = data.get('last_name')
    
    if not all([email, roll_number, first_name, last_name]):
        return jsonify({'message': 'Missing required fields: email, roll_number, first_name, last_name'}), 400
    
    dob_str = data.get('dob')
    dob = None
    if dob_str:
        try:
            dob = datetime.strptime(dob_str, '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'message': 'Invalid date format for dob, use YYYY-MM-DD'}), 400
    
    # Check if user already exists
    user = User.query.filter_by(email=email).first()
    if not user:
        user = User(email=email, role='student')
        user.set_password(password)
        db.session.add(user)
        db.session.flush() # Get user ID
        
    if Student.query.filter_by(roll_number=roll_number).first():
        return jsonify({'message': 'Roll number already exists'}), 400
        
    new_student = Student(
        user_id=user.id,
        roll_number=roll_number,
        first_name=first_name,
        last_name=last_name,
        phone=data.get('phone'),
        department=data.get('department'),
        semester=data.get('semester'),
        dob=dob
    )
    
    db.session.add(new_student)
    db.session.commit()
    
    return jsonify(new_student.to_dict()), 201

@students_bp.route('/<int:id>', methods=['GET'])
@jwt_required()
def get_student(id):
    student = Student.query.get_or_404(id)
    identity = get_jwt_identity()
    
    if get_jwt().get('role') != 'admin' and identity.get('id') != student.user_id:
        return jsonify({'message': 'Unauthorized'}), 403
        
    return jsonify(student.to_dict()), 200

@students_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_student(id):
    if not is_admin():
        return jsonify({'message': 'Unauthorized'}), 403
        
    student = Student.query.get_or_404(id)
    data = request.get_json()
    
    student.first_name = data.get('first_name', student.first_name)
    student.last_name = data.get('last_name', student.last_name)
    student.phone = data.get('phone', student.phone)
    student.department = data.get('department', student.department)
    student.semester = data.get('semester', student.semester)
    if 'dob' in data and data['dob']:
        try:
            student.dob = datetime.strptime(data['dob'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'message': 'Invalid date format for dob, use YYYY-MM-DD'}), 400
        
    db.session.commit()
    return jsonify(student.to_dict()), 200

@students_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_student(id):
    if not is_admin():
        return jsonify({'message': 'Unauthorized'}), 403
        
    student = Student.query.get_or_404(id)
    user = User.query.get(student.user_id)
    
    db.session.delete(student)
    if user:
        db.session.delete(user) # Delete associated user login
    db.session.commit()
    
    return jsonify({'message': 'Student deleted successfully'}), 200
