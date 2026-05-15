# Professional Full-Stack Student Management System

A modern, responsive, and professional web application for managing students, attendance, marks, and fees. Built with React, Tailwind CSS, Flask, and MySQL.

## Features

**Admin Dashboard:**
*   Manage Student Profiles (CRUD)
*   Track and mark student attendance
*   Manage student grades and marks
*   Track fee payments and dues
*   View Analytics (Total Students, Fee Status, Attendance Trends) via Chart.js
*   Role-based access control (JWT Authentication)

**Student Portal:**
*   Secure Login
*   View personal profile and academic details
*   Download ID Card (Auto-generated PDF)
*   View attendance history
*   Check pending fees
*   View marks and grades

## Tech Stack

*   **Frontend:** React.js, Vite, Tailwind CSS, Lucide React (Icons), React Chart.js 2, Axios.
*   **Backend:** Python, Flask, Flask-RESTful, Flask-SQLAlchemy, Flask-JWT-Extended, ReportLab (PDFs).
*   **Database:** MySQL (SQLAlchemy ORM).

## Setup & Installation

### 1. Database Setup
1. Ensure you have MySQL installed and running.
2. Create a database named `sms_db`.
3. (Optional) Run the queries in `database_schema.sql` or let SQLAlchemy auto-create tables on first run.

### 2. Backend Setup
1. Navigate to the `backend` folder: `cd backend`
2. Create a virtual environment: `python -m venv venv`
3. Activate the virtual environment:
   * Windows: `venv\Scripts\activate`
   * Mac/Linux: `source venv/bin/activate`
4. Install dependencies: `pip install -r requirements.txt`
5. Configure environment variables: Rename `.env.example` (or edit `.env`) to update `DATABASE_URI` with your MySQL credentials. (e.g., `mysql+pymysql://root:password@localhost/sms_db`)
6. Run the server: `python run.py` (The server will run on `http://localhost:5000` and automatically create tables).

### 3. Frontend Setup
1. Navigate to the `frontend` folder: `cd frontend`
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`
4. Access the app at `http://localhost:3000`

## Initial Login
To create the initial admin user, you can use a tool like Postman or run a Python script to hash a password and insert it into the database, or create a CLI command in Flask.
For testing, a registration endpoint `/api/auth/register` is available.
