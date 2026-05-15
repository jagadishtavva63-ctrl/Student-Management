import io
from flask import send_file, Blueprint, jsonify
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from flask_mail import Message
from app import mail
from app.models import Student
from flask_jwt_extended import jwt_required

utils_bp = Blueprint('utils', __name__)

@utils_bp.route('/id-card/<int:student_id>', methods=['GET'])
@jwt_required()
def generate_id_card(student_id):
    student = Student.query.get_or_404(student_id)
    
    buffer = io.BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)
    
    p.drawString(100, 750, "STUDENT ID CARD")
    p.drawString(100, 730, "=================")
    p.drawString(100, 700, f"Name: {student.first_name} {student.last_name}")
    p.drawString(100, 680, f"Roll Number: {student.roll_number}")
    p.drawString(100, 660, f"Department: {student.department}")
    p.drawString(100, 640, f"Phone: {student.phone}")
    
    p.showPage()
    p.save()
    
    buffer.seek(0)
    return send_file(buffer, as_attachment=True, download_name=f"{student.roll_number}_id_card.pdf", mimetype='application/pdf')

def send_notification_email(to_email, subject, body):
    try:
        msg = Message(subject, sender='noreply@sms.com', recipients=[to_email])
        msg.body = body
        mail.send(msg)
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False
