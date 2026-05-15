from app import create_app, db
from app.models import User

app = create_app()

with app.app_context():
    db.create_all()
    
    # Check if admin already exists
    admin = User.query.filter_by(email='admin').first()
    if not admin:
        admin = User(email='admin', role='admin')
        admin.set_password('root')
        db.session.add(admin)
        db.session.commit()
        print("Admin user created successfully! Username: admin | Password: root")
    else:
        admin.set_password('root')
        db.session.commit()
        print("Admin user password updated! Username: admin | Password: root")
