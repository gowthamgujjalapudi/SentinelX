
# SentinelX

### Mini Security Operations Center (SOC)

SentinelX is a lightweight Security Operations Center platform designed to collect, analyze, detect, and visualize security events in real time.

It combines a Python-based detection engine, FastAPI backend, SQLite database, WebSocket communication, and a Next.js security dashboard into a single monitoring platform.

---

## Overview

Security teams need to continuously monitor authentication activity, network behavior, and other security events to identify suspicious activity.

SentinelX demonstrates the core workflow of a SOC:

```text
Security Logs
      ↓
Log Collector
      ↓
Detection Engine
      ↓
SQLite Database
      ↓
FastAPI Backend
      ↓
WebSocket
      ↓
Next.js Dashboard
      ↓
Security Alerts
      ↓
AI Analyst

The project currently focuses on detecting two common security behaviors:

SSH brute-force authentication attempts
Network port scanning

---

## Screenshots

### Dashboard Overview

![SentinelX Dashboard](screenshots/dashboard-overview.png)

### Security Alerts

![Security Alerts](screenshots/security-alerts.png)

### AI Security Analyst

![AI Security Analyst](screenshots/ai-security-analyst.png)

### API Documentation

![FastAPI Documentation](screenshots/api-documentation.png)

Features
🔐 Security Event Collection

SentinelX collects authentication events from log files and converts them into structured security events.

Supported authentication events include:

Successful SSH login
Failed SSH login
🛡️ Threat Detection

The detection engine analyzes incoming events using configurable rule-based detection logic.

Brute-Force Detection

Triggers when:

5 or more failed login attempts
within 5 minutes
from the same source IP

Severity:

HIGH
Port Scan Detection

Triggers when:

10 or more unique destination ports
are contacted within 1 minute
from the same source IP

Severity:

MEDIUM

These thresholds are simplified project rules intended for demonstration and testing. They are not universal production security thresholds.

Real-Time Monitoring

SentinelX uses WebSockets to push newly received security events and generated alerts to connected dashboard clients.

This allows the dashboard to update without requiring a manual page refresh.

Security Dashboard

The Next.js dashboard provides visibility into:

Total security events
Total alerts
High-severity alerts
Medium-severity alerts
Brute-force detections
Port-scan detections
Event-type distribution
Alert-type distribution
Severity distribution
Top source IP addresses
Recent security events
Security alerts
AI Security Analyst

SentinelX includes an analyst layer that processes generated alerts and provides:

Threat summary
Alert analysis
Assessed severity
Recommended investigation actions

The current implementation uses rule-based analysis logic and is designed as an analyst-assistance layer rather than a trained machine-learning model.

Technology Stack
Backend
Python
FastAPI
Pydantic
SQLite
WebSockets
Frontend
Next.js
React
TypeScript
Tailwind CSS
Recharts
Security / Detection
Log parsing
Source IP analysis
Time-window based detection
Brute-force detection
Port-scan detection
Alert generation
Project Structure
SentinelX/
│
├── backend/
│   ├── ai/
│   │   ├── __init__.py
│   │   └── analyst.py
│   │
│   ├── detection/
│   │   └── engine.py
│   │
│   ├── models/
│   │   └── security_event.py
│   │
│   ├── database.py
│   └── main.py
│
├── collector/
│   └── collector.py
│
├── frontend/
│   ├── app/
│   │   ├── alerts/
│   │   ├── detection/
│   │   ├── events/
│   │   └── page.tsx
│   │
│   └── package.json
│
├── .gitignore
└── README.md
How It Works
1. Log Collection

The collector monitors authentication logs:

auth.log

It parses supported SSH authentication events and converts them into structured JSON events.

2. Event Ingestion

Events are sent to the FastAPI backend:

POST /events
3. Detection

The Detection Engine analyzes every incoming event.

For example:

Failed Login
      ↓
Source IP identified
      ↓
Previous failures checked
      ↓
5 failures within 5 minutes?
      ↓
YES
      ↓
BRUTE_FORCE ALERT
4. Database Storage

Events and alerts are stored in SQLite.

Main tables:

events
alerts
5. Real-Time Dashboard

The backend broadcasts new security activity through:

WebSocket
/ws

The Next.js dashboard receives these events and updates the monitoring interface.

6. Analyst Assistance

Generated alerts can be analyzed through:

POST /ai/analyze

The analyst layer returns a structured security assessment and recommended investigation actions.

API Endpoints
Method	Endpoint	Purpose
GET	/	API information
GET	/health	Health check
POST	/events	Submit security event
GET	/events	Retrieve security events
GET	/alerts	Retrieve security alerts
GET	/stats	Retrieve dashboard statistics
POST	/ai/analyze	Analyze a security alert
WebSocket	/ws	Real-time security updates
Running SentinelX
Backend
cd backend
source venv/bin/activate
uvicorn main:app --host 0.0.0.0 --port 8000 --reload

Backend:

http://localhost:8000
Frontend

Open another terminal:

cd frontend
npm install
npm run dev

Dashboard:

http://localhost:3000
Collector

Open another terminal:

cd collector
python collector.py

The collector watches:

collector/auth.log

and sends supported authentication events to the SentinelX backend.

Example Detection

Example failed authentication activity:

Failed password for admin from 192.168.99.50 port 22

After repeated failures from the same source IP:

BRUTE_FORCE
Severity: HIGH
Source IP: 192.168.99.50

The alert is stored in the database and pushed to the dashboard through WebSocket.

The alert can then be analyzed using the AI Analyst.

Security Considerations

The following files are intentionally excluded from version control:

.env
.env.*
venv/
node_modules/
.next/
*.db
*.log

This prevents local environments, generated files, databases, and log data from being unnecessarily committed to the repository.

Project Status
SentinelX v1
 Security event model
 Authentication log collector
 Brute-force detection
 Port-scan detection
 SQLite event storage
 SQLite alert storage
 FastAPI backend
 REST APIs
 WebSocket real-time monitoring
 Next.js security dashboard
 Security analytics
 Alert management
 AI analyst layer
 GitHub repository
Disclaimer

SentinelX is an educational cybersecurity project created to demonstrate core Security Operations Center concepts such as security-event collection, rule-based detection, alert generation, event storage, real-time monitoring, and analyst assistance.

It is not intended to replace a production SIEM/SOC platform.

Author

Gowtham Gujjalapudi

Cybersecurity Student
B.Tech — IoT & Cyber Security


