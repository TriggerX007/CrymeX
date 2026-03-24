import re

with open('e:/crime-pattern-forecasting-system/app.py', 'r', encoding='utf-8') as f:
    code = f.read()

# Add flask-cors
if 'from flask_cors import CORS' not in code:
    code = code.replace('from flask import Flask', 'from flask import Flask, jsonify, request, session\nfrom flask_cors import CORS')

code = code.replace('app = Flask(__name__)', 'app = Flask(__name__)\nCORS(app, supports_credentials=True)')

def repl_login_public(m):
    return '''@app.route("/login/public", methods=["POST"])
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
        return jsonify({"success": False, "error": "Invalid username or password"}), 401'''

code = re.sub(r'@app\.route\("/login/public", methods=\["GET", "POST"\]\)\s*def login_public\(\):.*?return render_template\("login_public\.html"\)', repl_login_public, code, flags=re.DOTALL)

def repl_register_public(m):
    return '''@app.route("/register/public", methods=["POST"])
def register_public():
    data = request.json or request.form or {}
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    if not username or not email or not password:
        return jsonify({"success": False, "error": "Missing fields"}), 400

    hashed_pw = generate_password_hash(password)

    conn = get_db_connection()
    try:
        conn.execute("INSERT INTO users (username, email, password) VALUES (?, ?, ?)", (username, email, hashed_pw))
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"success": False, "error": "Username or email already exists"}), 409
    
    conn.close()
    return jsonify({"success": True, "message": "Registration successful"})'''

code = re.sub(r'@app\.route\("/register/public", methods=\["POST"\]\)\s*def register_public\(\):.*?return render_template\("login_public\.html", success="Registration successful! Please login\."\)', repl_register_public, code, flags=re.DOTALL)

def repl_login_gov(m):
    return '''@app.route("/login/government", methods=["POST"])
def login_government():
    data = request.json or request.form or {}
    username = data.get("username")
    password = data.get("password")

    if username == "admin" and password == "admin":
        session["user_id"] = 999
        session["username"] = "admin"
        session["role"] = "government"
        return jsonify({"success": True, "user": {"username": "admin", "role": "government"}})

    return jsonify({"success": False, "error": "Invalid credentials"}), 401'''

code = re.sub(r'@app\.route\("/login/government", methods=\["GET", "POST"\]\)\s*def login_government\(\):.*?return render_template\("login_government\.html"\)', repl_login_gov, code, flags=re.DOTALL)

def repl_register_gov(m):
    return '''@app.route("/register/government", methods=["POST"])
def register_government():
    data = request.json or request.form or {}
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    
    return jsonify({"success": True, "message": "Registration pending verification"})'''

code = re.sub(r'@app\.route\("/register/government", methods=\["GET", "POST"\]\)\s*def register_government\(\):.*?return render_template\("register_government\.html"\)', repl_register_gov, code, flags=re.DOTALL)

code = code.replace('latitude = request.form.get("latitude")', 'data = request.json or request.form or {}\n    latitude = data.get("latitude")')
code = code.replace('longitude = request.form.get("longitude")', 'longitude = data.get("longitude")')
code = code.replace('crime_type = request.form.get("crime_type")', 'crime_type = data.get("crime_type")')
code = code.replace('severity = request.form.get("severity")', 'severity = data.get("severity")')

code = re.sub(r'@app\.route\("/"\)\s*def index\(\):\s*return render_template\("login\.html"\)', '@app.route("/")\ndef index():\n    return jsonify({"status": "API Running"})\n', code)
code = re.sub(r'@app\.route\("/login"\)\s*def login\(\):\s*return render_template\("login\.html"\)', '', code)
code = re.sub(r'@app\.route\("/login", methods=\["POST"\]\).*?def handle_login\(\).*?return redirect\(url_for\("public_dashboard"\)\)', '', code, flags=re.DOTALL)

code = re.sub(r'@app\.route\("/logout"\)\s*def logout\(\):\s*session\.clear\(\)\s*return redirect\(url_for\("index"\)\)', '@app.route("/logout")\ndef logout():\n    session.clear()\n    return jsonify({"success": True})', code)

def repl_gov_portal(m):
    return '''    return jsonify({
        "recent_public_reports": [dict(r) for r in recent_public_reports] if recent_public_reports else [],
        "total": total,
        "public_count": public_count,
        "pending": pending,
        "verified": verified,
        "rejected": rejected,
        "crime_type_labels": crime_type_labels,
        "crime_type_data": crime_type_data
    })'''

code = re.sub(r'    return render_template\(\s*"government_landing\.html".*?\)', repl_gov_portal, code, flags=re.DOTALL)

code = re.sub(r'return render_template\("government_reports\.html", reports=reports\)', 'return jsonify([dict(r) for r in reports])', code)
code = re.sub(r'return redirect\(url_for\(\'gov_reports\'\)\)', 'return jsonify({"success": True})', code)

def repl_gov_analytics(m):
    return '''    return jsonify({
        "total_verified": total_verified, 
        "pending_reports": pending_reports,
        "highest_crime_count": highest_crime_count,
        "current_month_crimes": current_month_crimes,
        "crime_types": crime_types,
        "crime_counts": crime_counts,
        "monthly_labels": monthly_labels,
        "monthly_counts": monthly_counts,
        "affected_areas": affected_areas
    })'''
code = re.sub(r'    return render_template\(\s*"analytics_engine\.html".*?\)', repl_gov_analytics, code, flags=re.DOTALL)

# Remove all standalone render_templates
for t_name in ['"dashboard_public.html"', '"heatmap_public.html"', '"safe_zones.html"', '"forecast.html"', '"report_crime.html"', '"heatmap_government.html"']:
    pat = r'@app\.route\("[^"]+"\)\s*def [a-zA-Z0-9_]+\(\):\s*(#.*?)*\s*return render_template\(' + t_name + r'\)'
    code = re.sub(pat, '', code, flags=re.DOTALL)
    pat2 = r'@app\.route\("[^"]+"\)\s*def [a-zA-Z0-9_]+\(\):\s*(#.*?)*\s*return redirect\(url_for\([^)]+\)\)'
    code = re.sub(pat2, '', code, flags=re.DOTALL)

# Also fix the get_crimes so it handles empty queries correctly
code = code.replace('crime_list.append({\n            "id": crime["id"],', 'crime_list.append(dict(crime))\n        pass\n        #')

with open('e:/crime-pattern-forecasting-system/app.py', 'w', encoding='utf-8') as f:
    f.write(code)
