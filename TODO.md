# TODO: Implement Public-Assisted Crime Reporting System

- [ ] Create SQLite database schema (crime_reports.db with crime_reports table)
- [ ] Add Flask routes: POST /report-crime, GET /api/crimes
- [ ] Create public crime reporting page (templates/report_crime.html) with map click, form, JS to submit
- [ ] Update government heatmap (heatmap_government.html) to fetch from /api/crimes and display real data
- [ ] Update government dashboard (dashboard_government.html) to show counters from DB
- [ ] Test full flow: Report crime from public page, verify in DB, see on heatmap, check dashboard counters
- [ ] Ensure dark UI and professional look
- [ ] Add clear comments in code for viva explanation
