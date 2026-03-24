from flask import Flask, jsonify, request, session, render_template, redirect, url_for, flash
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import google.generativeai as genai
from dotenv import load_dotenv
import os

load_dotenv()
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-1.5-flash')

app = Flask(__name__)
CORS(app, supports_credentials=True)
app.secret_key = "crime_forecasting_secret_key"

# Database helper function
def get_db_connection():
    conn = sqlite3.connect('crime_reports.db')
    conn.row_factory = sqlite3.Row
    return conn

def migrate_db():
    conn = get_db_connection()
    # Users table updates
    cols_users = [
        ("phone_number", "TEXT"),
        ("is_phone_verified", "INTEGER DEFAULT 0"),
        ("credibility_score", "REAL DEFAULT 50.0"),
        ("total_reports", "INTEGER DEFAULT 0"),
        ("verified_reports", "INTEGER DEFAULT 0"),
        ("rejected_reports", "INTEGER DEFAULT 0"),
        ("full_name", "TEXT"),
        ("role", "TEXT DEFAULT 'field_officer'"),
        ("department", "TEXT DEFAULT 'General'"),
        ("badge_number", "TEXT DEFAULT NULL")
    ]
    for col, ctype in cols_users:
        try:
            conn.execute(f"ALTER TABLE users ADD COLUMN {col} {ctype}")
        except: pass

    # Crime reports updates
    cols_reports = [
        ("reporter_name", "TEXT"),
        ("reporter_phone", "TEXT"),
        ("reporter_email", "TEXT"),
        ("reporter_credibility", "REAL"),
        ("reporter_id", "INTEGER"),
        ("assigned_officer", "TEXT"),
        ("escalated_to", "TEXT")
    ]
    for col, ctype in cols_reports:
        try:
            conn.execute(f"ALTER TABLE crime_reports ADD COLUMN {col} {ctype}")
        except: pass

    # SOS Alerts Table
    conn.execute("""
        CREATE TABLE IF NOT EXISTS sos_alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            alert_type TEXT,  -- 'broadcast' or 'execute'
            latitude REAL,
            longitude REAL,
            location_name TEXT,
            accuracy REAL,
            status TEXT DEFAULT 'active',
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()

migrate_db()

def create_default_accounts():
    conn = get_db_connection()
    senior = conn.execute("SELECT id FROM users WHERE role = 'senior_official' LIMIT 1").fetchone()
    if not senior:
        conn.execute("""
            INSERT INTO users 
            (username, email, password, role, department)
            VALUES (?, ?, ?, ?, ?)
        """, (
            'senior_admin',
            'senior@crymex.gov',
            generate_password_hash('Senior@123'),
            'senior_official',
            'Command Center'
        ))
        conn.commit()
    conn.close()

create_default_accounts()

@app.route("/")
def index():
    return jsonify({"status": "API Running"})


@app.route("/sw.js")
def serve_sw():
    response = app.send_static_file("sw.js")
    response.headers["Content-Type"] = "application/javascript"
    return response

@app.route("/manifest.json")
def serve_manifest():
    response = app.send_static_file("manifest.json")
    response.headers["Content-Type"] = "application/manifest+json"
    return response





@app.route("/login/government", methods=["POST"])
def login_government():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    selected_role = data.get('role', '').strip()
    
    conn = get_db_connection()
    user = conn.execute(
        'SELECT * FROM users WHERE username = ?',
        (username,)
    ).fetchone()
    conn.close()
    
    if not user:
        return jsonify({'error': 'Invalid credentials'}), 401
    
    if not check_password_hash(user['password'], password):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    # Check role matches
    if user['role'] != selected_role:
        return jsonify({
            'error': f'Access denied for {selected_role} role'
        }), 403
    
    session['gov_user'] = username
    session['gov_role'] = user['role']
    session['gov_department'] = user['department']
    
    return jsonify({
        'success': True,
        'role': user['role'],
        'username': username,
        'department': user['department'],
        'user': {'username': username, 'role': user['role'], 'department': user['department']}
    })

@app.route("/register/government", methods=["POST"])
def register_government():
    data = request.json or {}
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role", "field_officer")
    
    if not username or not email or not password:
        return jsonify({"success": False, "error": "Missing fields"}), 400
        
    if role == "senior_official" and data.get("invite_code") != "GCAS-SENIOR-2026":
        return jsonify({"success": False, "error": "Invalid invite code"}), 403
        
    conn = get_db_connection()
    try:
        conn.execute("INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)",
                     (username, email, generate_password_hash(password), role))
        conn.commit()
    except sqlite3.IntegrityError:
        return jsonify({"success": False, "error": "Username or email already exists"}), 400
    finally:
        conn.close()
    
    return jsonify({"success": True, "message": "Registration complete"})

@app.route("/api/gov/portal")
def gov_portal():
    conn = get_db_connection()

    # Latest pending public reports
    recent_public_reports = conn.execute(
        """
        SELECT id, latitude, longitude, crime_type, severity, reported_by, status, timestamp
        FROM crime_reports
        WHERE reported_by = ? AND status = ?
        ORDER BY timestamp DESC
        LIMIT 5
        """,
        ("public", "Pending"),
    ).fetchall()

    # Stats
    total = conn.execute('SELECT COUNT(*) FROM crime_reports').fetchone()[0]
    public_count = conn.execute('SELECT COUNT(*) FROM crime_reports WHERE reported_by = "public"').fetchone()[0]
    pending = conn.execute('SELECT COUNT(*) FROM crime_reports WHERE status = "Pending"').fetchone()[0]
    verified = conn.execute('SELECT COUNT(*) FROM crime_reports WHERE status = "Verified"').fetchone()[0]
    rejected = conn.execute('SELECT COUNT(*) FROM crime_reports WHERE status = "Rejected"').fetchone()[0]

    # Incident Types for Chart (Verified only for accuracy?) Or all? User didn't specify, but usually charts show verified data. 
    # Let's keep existing logic but maybe filter by verified if that makes sense? 
    # For now, let's just count all for the chart as per previous logic, or maybe verified? The prompt says "Government Dashboard: Update KPI cards". Charts are separate. 
    # I'll convert charts to show all for now as per previous logic, or maybe just verified?
    # Actually, let's stick to the prompt's explicit instructions: "Update KPI cards". I'll leave charts as is for now unless specified otherwise.
    crime_types = conn.execute('''
        SELECT crime_type, COUNT(*) as count 
        FROM crime_reports 
        GROUP BY crime_type
    ''').fetchall()
    
    crime_type_labels = [row['crime_type'] for row in crime_types]
    crime_type_data = [row['count'] for row in crime_types]

    conn.close()

    return jsonify({
        "recent_public_reports": [dict(r) for r in recent_public_reports] if recent_public_reports else [],
        "total": total,
        "public_count": public_count,
        "pending": pending,
        "verified": verified,
        "rejected": rejected,
        "crime_type_labels": crime_type_labels,
        "crime_type_data": crime_type_data
    })

@app.route("/logout")
def logout():
    session.clear()
    return jsonify({"success": True})

@app.route("/api/gov/analytics")
def gov_analytics():
    import datetime
    conn = get_db_connection()
    target_crimes = ["Assault", "Cyber Crime", "Robbery", "Theft"]
    placeholders = ",".join(["?"] * len(target_crimes))
    
    total_verified = conn.execute(
        f'SELECT COUNT(*) FROM crime_reports WHERE status = "Verified" AND crime_type IN ({placeholders})', target_crimes
    ).fetchone()[0]
    
    pending_reports = conn.execute(
        f'SELECT COUNT(*) FROM crime_reports WHERE status = "Pending" AND crime_type IN ({placeholders})', target_crimes
    ).fetchone()[0]
    
    crime_groups = conn.execute(
        f'SELECT crime_type, COUNT(*) FROM crime_reports WHERE crime_type IN ({placeholders}) GROUP BY crime_type', target_crimes
    ).fetchall()
    crime_dict = {row['crime_type']: row[1] for row in crime_groups}
    
    crime_types = target_crimes
    crime_counts = [crime_dict.get(c, 0) for c in target_crimes]
    highest_crime_count = max(crime_counts) if crime_counts else 0
    
    current_month_str = datetime.datetime.now().strftime('%Y-%m')
    current_month_crimes = conn.execute(
        f'SELECT COUNT(*) FROM crime_reports WHERE crime_type IN ({placeholders}) AND strftime("%Y-%m", timestamp) = ?', target_crimes + [current_month_str]
    ).fetchone()[0]
    
    monthly_data = conn.execute(
        f'SELECT strftime("%Y-%m", timestamp) as month, COUNT(*) FROM crime_reports WHERE crime_type IN ({placeholders}) GROUP BY month ORDER BY month', target_crimes
    ).fetchall()
    
    monthly_labels = [row['month'] for row in monthly_data] if monthly_data else []
    monthly_counts = [row[1] for row in monthly_data] if monthly_data else []
    
    area_groups = conn.execute(
        f'''SELECT round(latitude, 1) as lat_bin, round(longitude, 1) as lng_bin, COUNT(*) as count 
            FROM crime_reports WHERE crime_type IN ({placeholders}) GROUP BY lat_bin, lng_bin ORDER BY count DESC LIMIT 5''', target_crimes
    ).fetchall()
    
    affected_areas = []
    for row in area_groups:
        area_name = f"Zone Lat:{row['lat_bin']} Lng:{row['lng_bin']}"
        affected_areas.append({'name': area_name, 'count': row['count']})
        
    conn.close()
    
    return jsonify({
        "total_verified": total_verified, 
        "pending_reports": pending_reports,
        "highest_crime_count": highest_crime_count,
        "current_month_crimes": current_month_crimes,
        "crime_types": crime_types,
        "crime_counts": crime_counts,
        "monthly_labels": monthly_labels,
        "monthly_counts": monthly_counts,
        "affected_areas": affected_areas
    })

@app.route("/api/gov/reports")
def gov_reports():
    conn = get_db_connection()
    reports = conn.execute('SELECT * FROM crime_reports ORDER BY timestamp DESC').fetchall()
    conn.close()
    return jsonify([dict(r) for r in reports])






def generate_forecast_data():
    import numpy as np
    from sklearn.cluster import KMeans
    
    conn = get_db_connection()
    crimes = conn.execute('SELECT * FROM crime_reports WHERE status IN ("Verified", "Pending")').fetchall()
    conn.close()

    if len(crimes) < 3:
        # Mock data fallback
        return [
            {
                "lat": 9.96,
                "lng": 76.28,
                "intensity": 0.9,
                "risk_level": "High",
                "dominant_crime": "Theft",
                "incident_count": 5,
                "avg_severity": 4.5
            },
            {
                "lat": 9.97,
                "lng": 76.27,
                "intensity": 0.6,
                "risk_level": "Medium",
                "dominant_crime": "Assault",
                "incident_count": 3,
                "avg_severity": 3.0
            }
        ]
    
    coords = np.array([[float(c["latitude"]), float(c["longitude"])] for c in crimes])
    
    n_clusters = min(10, max(1, len(crimes) // 2))
    
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    labels = kmeans.fit_predict(coords)
    centers = kmeans.cluster_centers_

    clusters = []
    for i in range(n_clusters):
        cluster_crimes = [c for idx, c in enumerate(crimes) if labels[idx] == i]
        if not cluster_crimes:
            continue
            
        count = len(cluster_crimes)
        avg_severity = sum([float(c["severity"] or 1.0) for c in cluster_crimes]) / count
        
        crime_types = [c["crime_type"] for c in cluster_crimes]
        dominant_crime = max(set(crime_types), key=crime_types.count)
        
        risk_score = count * avg_severity
        
        if risk_score > 15:
            risk_level = "High"
            intensity = 0.9
        elif risk_score > 5:
            risk_level = "Medium"
            intensity = 0.6
        else:
            risk_level = "Low"
            intensity = 0.3
            
        clusters.append({
            "lat": float(centers[i][0]),
            "lng": float(centers[i][1]),
            "intensity": intensity,
            "risk_level": risk_level,
            "dominant_crime": dominant_crime,
            "incident_count": count,
            "avg_severity": round(avg_severity, 1)
        })

    return clusters

@app.route("/api/forecast")
def get_forecast():
    return jsonify(generate_forecast_data())

@app.route("/api/safe-zones")
def get_safe_zones():
    data = generate_forecast_data()
    filtered = [d for d in data if d["risk_level"] in ("High", "Medium")]
    return jsonify(filtered)



@app.route("/report-crime", methods=["POST"])
def submit_crime_report():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db_connection()
    user = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    if not user:
        conn.close()
        return jsonify({"error": "User not found"}), 404

    # Get data from form
    data = request.json or request.form or {}
    latitude = data.get("latitude")
    longitude = data.get("longitude")
    crime_type = data.get("crime_type")
    severity = data.get("severity")

    # Validate data
    if not all([latitude, longitude, crime_type, severity]):
        conn.close()
        return jsonify({"error": "Missing required fields"}), 400

    try:
        latitude = float(latitude)
        longitude = float(longitude)
        severity = int(severity)
    except ValueError:
        conn.close()
        return jsonify({"error": "Invalid data types"}), 400

    # Auto-assign to a field officer if available
    field_officer = conn.execute("SELECT username FROM users WHERE role = 'field_officer' ORDER BY RANDOM() LIMIT 1").fetchone()
    assigned_officer = field_officer['username'] if field_officer else None

    # Insert into database with reporter info & assignment
    conn.execute('''
        INSERT INTO crime_reports (latitude, longitude, crime_type, severity, reported_by, status,
                                  reporter_name, reporter_phone, reporter_email, reporter_credibility, reporter_id, assigned_officer)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (latitude, longitude, crime_type, severity, "public", "Pending",
          user["full_name"], user["phone_number"], user["email"], user["credibility_score"], user["id"], assigned_officer))
    
    conn.execute("UPDATE users SET total_reports = total_reports + 1 WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()

    return jsonify({"message": "Crime report submitted successfully"}), 200

@app.route("/api/crimes")
def get_crimes():
    # Fetch verified AND pending crime reports from database
    conn = get_db_connection()
    crimes = conn.execute('SELECT * FROM crime_reports WHERE status IN ("Verified", "Pending")').fetchall()
    conn.close()

    # Convert to list of dicts
    crime_list = [dict(crime) for crime in crimes]

    return jsonify(crime_list)

@app.route("/api/stats")
def get_stats():
    # Fetch statistics for government dashboard
    conn = get_db_connection()
    total = conn.execute('SELECT COUNT(*) FROM crime_reports').fetchone()[0]
    public = conn.execute('SELECT COUNT(*) FROM crime_reports WHERE reported_by = "public"').fetchone()[0]
    pending = conn.execute('SELECT COUNT(*) FROM crime_reports WHERE status = "Pending"').fetchone()[0]
    conn.close()

    return jsonify({"total": total, "public": public, "pending": pending})

@app.route("/api/escalate-report", methods=["POST"])
def escalate_report():
    data = request.json or {}
    report_id = data.get("report_id")
    if not report_id: return jsonify({"error": "Missing report_id"}), 400
    conn = get_db_connection()
    conn.execute("UPDATE crime_reports SET status = 'Escalated', escalated_to = 'Command Center' WHERE id = ?", (report_id,))
    conn.commit()
    conn.close()
    return jsonify({"success": True})

@app.route("/api/assign-report", methods=["POST"])
def assign_report():
    data = request.json or {}
    report_id = data.get("report_id")
    officer = data.get("officer")
    if not report_id or not officer: return jsonify({"error": "Missing params"}), 400
    conn = get_db_connection()
    # If reassigned from Escalated, reset to Pending so the timer restarts
    conn.execute("UPDATE crime_reports SET assigned_officer = ?, status = 'Pending', timestamp = CURRENT_TIMESTAMP WHERE id = ?", (officer, report_id))
    conn.commit()
    conn.close()
    return jsonify({"success": True})

@app.route("/api/verify/<int:report_id>")
def verify_report(report_id):
    conn = get_db_connection()
    report = conn.execute("SELECT * FROM crime_reports WHERE id = ?", (report_id,)).fetchone()
    if not report:
        conn.close()
        return jsonify({"success": False, "error": "Report not found"})

    conn.execute('UPDATE crime_reports SET status = "Verified" WHERE id = ?', (report_id,))

    if report["reporter_id"]:
        conn.execute("UPDATE users SET verified_reports = verified_reports + 1 WHERE id = ?", (report["reporter_id"],))
        updated_user = conn.execute("SELECT verified_reports, total_reports FROM users WHERE id = ?", (report["reporter_id"],)).fetchone()
        if updated_user["total_reports"] > 0:
            new_score = min(100.0, (updated_user["verified_reports"] / updated_user["total_reports"]) * 100)
            conn.execute("UPDATE users SET credibility_score = ? WHERE id = ?", (new_score, report["reporter_id"]))

    conn.commit()
    conn.close()
    return jsonify({"success": True})

@app.route("/api/reject/<int:report_id>")
def reject_report(report_id):
    conn = get_db_connection()
    report = conn.execute("SELECT * FROM crime_reports WHERE id = ?", (report_id,)).fetchone()
    if not report:
        conn.close()
        return jsonify({"success": False, "error": "Report not found"})

    conn.execute('UPDATE crime_reports SET status = "Rejected" WHERE id = ?', (report_id,))

    if report["reporter_id"]:
        conn.execute("UPDATE users SET rejected_reports = rejected_reports + 1 WHERE id = ?", (report["reporter_id"],))
        updated_user = conn.execute("SELECT credibility_score FROM users WHERE id = ?", (report["reporter_id"],)).fetchone()
        new_score = max(0.0, updated_user["credibility_score"] - 20)
        conn.execute("UPDATE users SET credibility_score = ? WHERE id = ?", (new_score, report["reporter_id"]))

    conn.commit()
    conn.close()
    return jsonify({"success": True})

@app.route("/api/officers")
def get_officers():
    conn = get_db_connection()
    officers = conn.execute("SELECT username, full_name, department, badge_number FROM users WHERE role = 'field_officer'").fetchall()
    
    # Calculate performance for each officer
    performance_data = []
    for off in officers:
        assigned = conn.execute("SELECT COUNT(*) FROM crime_reports WHERE assigned_officer = ?", (off["username"],)).fetchone()[0]
        verified = conn.execute("SELECT COUNT(*) FROM crime_reports WHERE assigned_officer = ? AND status = 'Verified'", (off["username"],)).fetchone()[0]
        performance_data.append({
            "username": off["username"],
            "full_name": off["full_name"],
            "department": off["department"],
            "badge_number": off["badge_number"],
            "total_assigned": assigned,
            "verified": verified,
            "response_rate": round(verified / assigned * 100) if assigned > 0 else 100
        })
    conn.close()
    return jsonify(performance_data)

@app.route("/login/public", methods=["POST"])
def login_public():
    data = request.json or request.form or {}
    username = data.get("username")
    password = data.get("password")

    conn = get_db_connection()
    user = conn.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
    conn.close()

    if user and check_password_hash(user["password"], password):
        session["user_id"] = user["id"]
        session["username"] = user["username"]
        return jsonify({"success": True, "user": {"username": user["username"], "role": "public"}})
    else:
        return jsonify({"success": False, "error": "Invalid username or password"}), 401

@app.route("/api/reporter/<int:user_id>")
def get_reporter_profile(user_id):
    conn = get_db_connection()
    user = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    if not user:
        conn.close()
        return jsonify({"error": "User not found"}), 404
    
    past_reports = conn.execute(
        "SELECT * FROM crime_reports WHERE reporter_id = ? ORDER BY timestamp DESC LIMIT 5", 
        (user_id,)
    ).fetchall()
    
    conn.close()
    
    user_raw = {k: user[k] for k in user.keys()}
    user_raw.pop("password", None)
    
    user_response = {
        **user_raw,
        "past_reports": [dict(r) for r in past_reports]
    }
    return jsonify(user_response)

@app.route("/verify-otp", methods=["POST"])
def verify_otp():
    data = request.json or {}
    otp = data.get("otp")
    expected_otp = session.get("otp")
    
    if otp and str(otp) == str(expected_otp):
        user_id = session.get("user_id")
        if user_id:
            conn = get_db_connection()
            conn.execute("UPDATE users SET is_phone_verified = 1 WHERE id = ?", (user_id,))
            conn.commit()
            conn.close()
            return jsonify({"success": True, "message": "Phone verified successfully"})
    
    return jsonify({"success": False, "error": "Invalid OTP"}), 400

@app.route("/register/public", methods=["POST"])
def register_public():
    data = request.json or request.form or {}
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    full_name = data.get("full_name")
    phone = data.get("phone")

    if not all([username, email, password, full_name, phone]):
        return jsonify({"success": False, "error": "Missing fields"}), 400

    import random
    otp = random.randint(100000, 999999)
    session["otp"] = otp

    hashed_pw = generate_password_hash(password)

    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (username, email, password, full_name, phone_number, is_phone_verified, credibility_score) VALUES (?, ?, ?, ?, ?, ?, ?)", 
            (username, email, hashed_pw, full_name, phone, 0, 50.0)
        )
        user_id = cursor.lastrowid
        conn.commit()
        session["user_id"] = user_id
        session["username"] = username
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"success": False, "error": "Username or email already exists"}), 409
    
    conn.close()
    return jsonify({"success": True, "otp": otp, "message": f"Your OTP is: {otp} (Demo Mode)"})

@app.route("/api/broadcast-sos", methods=["POST"])
def broadcast_sos():
    user_id = session.get("user_id") # Null allowed for emergency broadcast
    
    data = request.json or {}
    lat = data.get("latitude")
    lng = data.get("longitude")
    loc_name = data.get("location_name")
    
    conn = get_db_connection()
    conn.execute("""
        INSERT INTO sos_alerts (user_id, alert_type, latitude, longitude, location_name)
        VALUES (?, ?, ?, ?, ?)
    """, (user_id, "broadcast", lat, lng, loc_name))
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": "Alert broadcasted to your area!"})

@app.route("/api/execute-sos", methods=["POST"])
def execute_sos():
    user_id = session.get("user_id") # Null allowed for emergency execute
    
    data = request.json or {}
    lat = data.get("latitude")
    lng = data.get("longitude")
    accuracy = data.get("accuracy")
    loc_name = data.get("location_name")
    
    conn = get_db_connection()
    conn.execute("""
        INSERT INTO sos_alerts (user_id, alert_type, latitude, longitude, accuracy, location_name)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (user_id, "execute", lat, lng, accuracy, loc_name))
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": "Location transmitted to law enforcement"})

@app.route("/api/sos-alerts")
def get_sos_alerts():
    conn = get_db_connection()
    alerts = conn.execute("""
        SELECT a.*, u.username as reporter_name 
        FROM sos_alerts a
        LEFT JOIN users u ON a.user_id = u.id
        WHERE a.status = 'active'
        ORDER BY a.timestamp DESC
    """).fetchall()
    conn.close()
    return jsonify([dict(a) for a in alerts])

@app.route("/api/resolve-sos/<int:alert_id>", methods=["POST"])
def resolve_sos(alert_id):
    conn = get_db_connection()
    conn.execute("UPDATE sos_alerts SET status = 'resolved' WHERE id = ?", (alert_id,))
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": "Alert resolved"})

@app.route('/api/notifications')
def get_notifications():
    conn = get_db_connection()
    
    # Get recent unread notifications
    notifications = []
    
    # Recent crimes (last 24 hours)
    recent_crimes = conn.execute("""
        SELECT id, crime_type, latitude, longitude, 
               severity, status, timestamp
        FROM crime_reports 
        WHERE datetime(timestamp) >= datetime('now', '-1 day')
        ORDER BY timestamp DESC
        LIMIT 10
    """).fetchall()
    
    for crime in recent_crimes:
        notifications.append({
            'id': f"crime_{crime['id']}",
            'type': 'crime',
            'title': f"New {crime['crime_type']} Reported",
            'message': f"Severity level {crime['severity']} incident near your area",
            'status': crime['status'],
            'timestamp': crime['timestamp'],
            'severity': crime['severity'],
            'read': False
        })
    
    user_id = session.get("user_id")
    if user_id:
        user_reports = conn.execute("""
            SELECT id, crime_type, status, timestamp
            FROM crime_reports
            WHERE reported_by = 'public'
            AND status IN ('Verified', 'Rejected')
            AND datetime(timestamp) >= datetime('now', '-7 days')
            ORDER BY timestamp DESC
            LIMIT 5
        """).fetchall()

        for report in user_reports:
            if report['status'] == 'Verified':
                title = "✅ Your report was verified"
            else:
                title = "❌ Your report was rejected"
            
            notifications.append({
                'id': f"report_{report['id']}",
                'type': 'report_status',
                'title': title,
                'message': f"Update on your {report['crime_type']} incident",
                'timestamp': report['timestamp'],
                'severity': 3 if report['status'] == 'Verified' else 1,
                'read': False
            })
    
    conn.close()
    
    # Sort by timestamp
    notifications.sort(key=lambda x: x['timestamp'], reverse=True)
    
    return jsonify(notifications[:15])

@app.route('/api/chatbot', methods=['POST'])
def chatbot():
    import datetime
    data = request.get_json()
    user_message = data.get('message', '').strip()
    
    if not user_message:
        return jsonify({'response': 'Please type a message.'})
    
    conn = get_db_connection()
    
    # Fetch all crimes with location names
    crimes = conn.execute("""
        SELECT id, crime_type, latitude, longitude, 
               severity, status, timestamp,
               reporter_name, reporter_credibility
        FROM crime_reports 
        ORDER BY timestamp DESC
    """).fetchall()
    
    conn.close()
    
    # Build crime context for Gemini
    crime_summary = []
    for c in crimes:
        crime_summary.append(
            f"- {c['crime_type']} at ({c['latitude']:.4f}, "
            f"{c['longitude']:.4f}), Severity: {c['severity']}/5, "
            f"Status: {c['status']}, Time: {c['timestamp']}"
        )
    
    crime_text = '\n'.join(crime_summary) if crime_summary else \
        'No crimes reported yet.'
    
    # Crime statistics
    total = len(crimes)
    verified = len([c for c in crimes if c['status'] == 'Verified'])
    pending = len([c for c in crimes if c['status'] == 'Pending'])
    
    crime_types = {}
    for c in crimes:
        ct = c['crime_type']
        crime_types[ct] = crime_types.get(ct, 0) + 1
    
    stats_text = '\n'.join(
        [f"- {k}: {v} incidents" for k, v in crime_types.items()]
    )
    
    # System prompt with full crime context
    system_prompt = f"""You are CrymeX Intelligence Assistant, 
an AI-powered safety assistant for the Ernakulam, Kerala, 
India region. You help public users stay safe by analyzing 
real crime data.

CURRENT CRIME DATABASE ({total} total reports):
{crime_text}

STATISTICS:
- Total Reports: {total}
- Verified: {verified}
- Pending: {pending}
- By Type:
{stats_text}

LOCATION CONTEXT:
- Sector: Ernakulam, Kerala, India
- Coordinates center: 9.9312, 76.2673
- When mentioning locations, reverse geocode the coordinates
  to give real area names like "Fort Nagar, Kochi" or 
  "Mahatma Gandhi Road, Ernakulam"

YOUR BEHAVIOR:
- Be concise and helpful
- Use emojis to make responses friendly
- Always prioritize user safety
- Give specific area names not just coordinates
- For dangerous areas mention the crime type and severity
- Keep responses under 150 words
- Use bullet points for lists
- If asked about specific areas, check the crime data
- Always end with a safety tip when discussing dangerous areas
- You are talking to a PUBLIC USER not government official
- Tone: helpful, friendly, safety-focused

IMPORTANT: You have access to REAL crime data above.
Use it to give accurate, location-specific answers."""

    try:
        # Send to Gemini
        response = model.generate_content(
            f"{system_prompt}\n\nUser: {user_message}"
        )
        
        bot_response = response.text
        
    except Exception as e:
        bot_response = (
            "⚠️ Intelligence system temporarily offline. "
            "Please try again in a moment."
        )
    
    return jsonify({
        'response': bot_response,
        'timestamp': datetime.datetime.now().strftime('%I:%M %p')
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
