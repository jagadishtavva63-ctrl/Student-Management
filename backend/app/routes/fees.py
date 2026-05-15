from flask import Blueprint, request, jsonify
from app.models import Fee, Student, db
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from datetime import datetime

fees_bp = Blueprint('fees', __name__)

def is_admin():
    claims = get_jwt()
    return claims.get('role') == 'admin'

@fees_bp.route('/', methods=['GET'])
@jwt_required()
def get_fees():
    student_id = request.args.get('student_id', type=int)
    identity = get_jwt_identity()

    if not is_admin() and get_jwt().get('role') == 'student':
        student = Student.query.filter_by(user_id=get_jwt_identity()).first()
        if not student:
            return jsonify({'message': 'Student profile not found'}), 404
        student_id = student.id
        
    query = Fee.query
    if student_id:
        query = query.filter_by(student_id=student_id)
        
    fees = [fee.to_dict() for fee in query.order_by(Fee.due_date.desc()).all()]
    return jsonify(fees), 200

@fees_bp.route('/', methods=['POST'])
@jwt_required()
def add_fee():
    if not is_admin():
        return jsonify({'message': 'Unauthorized'}), 403
        
    data = request.get_json()
    
    student_id = data.get('student_id')
    amount_due = data.get('amount_due')
    due_date_str = data.get('due_date')
    
    if not student_id or amount_due is None or not due_date_str:
        return jsonify({'message': 'Missing required fields: student_id, amount_due, due_date'}), 400
        
    try:
        due_date = datetime.strptime(due_date_str, '%Y-%m-%d').date()
    except ValueError:
        return jsonify({'message': 'Invalid date format for due_date, use YYYY-MM-DD'}), 400
    
    new_fee = Fee(
        student_id=student_id,
        amount_due=amount_due,
        amount_paid=data.get('amount_paid', 0),
        due_date=due_date,
        status=data.get('status', 'Pending')
    )
    
    db.session.add(new_fee)
    db.session.commit()
    return jsonify(new_fee.to_dict()), 201

@fees_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_fee(id):
    if not is_admin():
        return jsonify({'message': 'Unauthorized'}), 403
        
    fee = Fee.query.get_or_404(id)
    data = request.get_json()
    
    fee.amount_paid = data.get('amount_paid', fee.amount_paid)
    fee.status = data.get('status', fee.status)
    
    if 'due_date' in data and data['due_date']:
        try:
            fee.due_date = datetime.strptime(data['due_date'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'message': 'Invalid date format for due_date, use YYYY-MM-DD'}), 400
        
    db.session.commit()
    return jsonify(fee.to_dict()), 200
