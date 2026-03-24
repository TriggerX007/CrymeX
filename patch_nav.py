import os

gov_templates = [
    'government_landing.html', 
    'heatmap_government.html', 
    'forecast.html', 
    'government_reports.html', 
    'analytics_engine.html'
]

pub_templates = [
    'heatmap_public.html', 
    'safe_zones.html', 
    'report_crime.html'
]

gov_style = """
    <!-- Mobile Responsive Additions -->
    <style>
    @media (max-width: 768px) {
        .sidebar { display: none !important; }
        .content-overlay, .heatmap-layout, .analytics-layout, .reports-layout, .forecast-layout, .safe-zones-layout { 
            padding-bottom: 90px !important; margin-left: 0 !important; width: 100% !important; flex-direction: column !important; height: auto !important; position: static !important;
        }
        .main-content { margin-left: 0 !important; width: 100% !important; padding-bottom: 90px !important; position: static !important; }
        .glass-panel, .analytics-card, .chart-container, .table-container, .grid-container, .metrics-grid { 
            grid-template-columns: 1fr !important; 
            display: flex !important;
            flex-direction: column !important;
        }
        #heatmap, #world-map, #map, #crimeMap, #crimeHeatMap, .heatmap-map-container, .forecast-map-container, .safe-zones-map-container, #forecastMap, #safeZonesMap { height: 400px !important; min-height: 400px !important; width: 100% !important; }
        .heatmap-side-panel, .forecast-side-panel, .safe-zones-side-panel { width: 100% !important; }
        input, select, textarea, button { font-size: 16px !important; }
        body { overflow-y: auto !important; height: auto !important; }
    }

    .gov-bottom-nav { display: none; }
    @media (max-width: 768px) {
        .gov-bottom-nav {
            display: flex; position: fixed; bottom: 0; left: 0; right: 0; height: 76px;
            background: rgba(5,11,21,0.85); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
            border-top: 1px solid rgba(0,230,255,0.2); z-index: 9999;
            justify-content: space-around; align-items: center; padding: 0 10px 10px;
        }
        .gov-bottom-nav a { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: rgba(255,255,255,0.5); text-decoration: none; font-size: 10px; transition: 0.3s; width: 20%; }
        .gov-bottom-nav a.active { color: #00e6ff; text-shadow: 0 0 10px rgba(0,230,255,0.5); }
        .gov-bottom-nav i { font-size: 20px; }
    }
    </style>
"""

gov_nav = """
  <!-- Government Mobile Bottom Nav -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <nav class="gov-bottom-nav">
      <a href="{{ url_for('gov_portal') }}" class="{% if request.endpoint == 'gov_portal' %}active{% endif %}">
          <i class="fa-solid fa-desktop"></i><span>Dashboard</span>
      </a>
      <a href="{{ url_for('gov_heatmap') }}" class="{% if request.endpoint == 'gov_heatmap' %}active{% endif %}">
          <i class="fa-solid fa-map"></i><span>Heatmap</span>
      </a>
      <a href="{{ url_for('gov_reports') }}" class="{% if request.endpoint == 'gov_reports' %}active{% endif %}">
          <i class="fa-solid fa-folder-open"></i><span>Reports</span>
      </a>
      <a href="{{ url_for('gov_forecast') }}" class="{% if request.endpoint == 'gov_forecast' %}active{% endif %}">
          <i class="fa-solid fa-chart-line"></i><span>Forecast</span>
      </a>
      <a href="{{ url_for('gov_analytics') }}" class="{% if request.endpoint == 'gov_analytics' %}active{% endif %}">
          <i class="fa-solid fa-chart-pie"></i><span>Analytics</span>
      </a>
  </nav>
"""

pub_style = """
    <!-- Mobile Responsive Additions -->
    <style>
    @media (max-width: 768px) {
        .sidebar { display: none !important; }
        .main-content, .report-layout, .heatmap-layout, .container, .main, .page-wrapper, .forecast-layout, .safe-zones-layout { 
            padding-bottom: 90px !important; margin-left: 0 !important; width: 100% !important; flex-direction: column !important; height: auto !important; position: static !important;
        }
        #publicMap, #crimeReportMap, #safeZoneMap, #heatmap, #crimeHeatMap, .heatmap-map-container, .report-map-container, .safe-zones-map-container, #forecastMap, #safeZonesMap { height: 400px !important; min-height: 400px !important; width: 100% !important; }
        .heatmap-side-panel, .forecast-side-panel, .safe-zones-side-panel { width: 100% !important; }
        input, select, textarea { font-size: 16px !important; }
        .report-form-panel { width: 100% !important; }
        body { overflow-y: auto !important; height: auto !important; }
    }

    .pub-bottom-nav { display: none; }
    @media (max-width: 768px) {
        .pub-bottom-nav {
            display: flex; position: fixed; bottom: 0; left: 0; right: 0; height: 76px;
            background: rgba(5,20,18,0.85); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
            border-top: 1px solid rgba(0,229,200,0.2); z-index: 9999;
            justify-content: space-around; align-items: center; padding: 0 10px 10px;
        }
        .pub-bottom-nav a { display: flex; flex-direction: column; align-items: center; gap: 4px; color: rgba(255,255,255,0.4); text-decoration: none; font-size: 10px; width: 20%; }
        .pub-bottom-nav a.active { color: #00e5c8; text-shadow: 0 0 10px rgba(0,229,200,0.5); }
        .pub-bottom-nav i { font-size: 20px; }
        .pub-bottom-nav .report-btn {
            background: rgba(0,229,200,0.15); border: 1px solid rgba(0,229,200,0.4); border-radius: 20px;
            color: #00e5c8; padding: 8px 12px; position: relative; top: -5px; box-shadow: 0 4px 15px rgba(0,229,200,0.2);
            width: auto; flex: unset;
        }
    }
    </style>
"""

pub_nav = """
  <!-- Public Mobile Bottom Nav -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css" rel="stylesheet"/>
  <nav class="pub-bottom-nav">
      <a href="{{ url_for('public_dashboard') }}" class="{% if request.endpoint == 'public_dashboard' %}active{% endif %}">
          <i class="bi bi-grid-1x2-fill"></i><span>Home</span>
      </a>
      <a href="{{ url_for('public_heatmap') }}" class="{% if request.endpoint == 'public_heatmap' %}active{% endif %}">
          <i class="bi bi-map-fill"></i><span>Map</span>
      </a>
      <a href="{{ url_for('report_crime') }}" class="report-btn {% if request.endpoint == 'report_crime' %}active{% endif %}">
          <i class="bi bi-plus-lg"></i><span>Report</span>
      </a>
      <a href="{{ url_for('public_safe_zones') }}" class="{% if request.endpoint == 'public_safe_zones' %}active{% endif %}">
          <i class="bi bi-shield-fill"></i><span>Safe</span>
      </a>
      <a href="{{ url_for('logout') }}">
          <i class="bi bi-box-arrow-right"></i><span>Logout</span>
      </a>
  </nav>
"""

templates_dir = 'templates'

for filename in os.listdir(templates_dir):
    filepath = os.path.join(templates_dir, filename)
    if not os.path.isfile(filepath): continue
    
    is_gov = filename in gov_templates
    is_pub = filename in pub_templates
    if not is_gov and not is_pub: continue
    
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    style_to_add = gov_style if is_gov else pub_style
    nav_to_add = gov_nav if is_gov else pub_nav
    
    if "gov-bottom-nav" not in content and "pub-bottom-nav" not in content:
        content = content.replace("</head>", style_to_add + "\n</head>")
        content = content.replace("</body>", nav_to_add + "\n</body>")
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Patched {filename}")
