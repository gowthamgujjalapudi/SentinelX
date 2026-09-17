from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from models.security_event import SecurityEvent
from detection.engine import DetectionEngine
from database import (
    initialize_database,
    save_event,
    save_alert,
)

from ai.analyst import AIAnalyst

from datetime import datetime, timezone
import sqlite3


# ============================================================
# SENTINELX APPLICATION
# ============================================================

app = FastAPI(
    title="SentinelX",
    description="Mini Security Operations Center",
    version="1.0.0",
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# INITIALIZE COMPONENTS
# ============================================================

detection_engine = DetectionEngine()
ai_analyst = AIAnalyst()

initialize_database()


# ============================================================
# WEBSOCKET CONNECTION MANAGER
# ============================================================

class ConnectionManager:

    def __init__(self):
        self.active_connections = []

    async def connect(self, websocket: WebSocket):

        await websocket.accept()

        self.active_connections.append(websocket)

        print(
            f"[WEBSOCKET] Client connected "
            f"| Active clients: {len(self.active_connections)}"
        )

    def disconnect(self, websocket: WebSocket):

        if websocket in self.active_connections:

            self.active_connections.remove(websocket)

            print(
                f"[WEBSOCKET] Client disconnected "
                f"| Active clients: {len(self.active_connections)}"
            )

    async def broadcast(self, message):

        disconnected = []

        for connection in self.active_connections:

            try:

                await connection.send_json(message)

            except Exception:

                disconnected.append(connection)

        for connection in disconnected:

            self.disconnect(connection)


manager = ConnectionManager()


# ============================================================
# ROOT
# ============================================================

@app.get("/")
def root():

    return {
        "name": "SentinelX",
        "status": "online",
        "message": "Security Operations Center API is running",
    }


# ============================================================
# HEALTH
# ============================================================

@app.get("/health")
def health():

    return {
        "status": "healthy",
    }


# ============================================================
# WEBSOCKET
# ============================================================

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):

    await manager.connect(websocket)

    try:

        while True:

            await websocket.receive_text()

    except WebSocketDisconnect:

        manager.disconnect(websocket)

    except Exception:

        manager.disconnect(websocket)


# ============================================================
# RECEIVE SECURITY EVENT
# ============================================================

@app.post("/events")
async def receive_event(event: SecurityEvent):

    # --------------------------------------------------------
    # Save event
    # --------------------------------------------------------

    save_event(event)


    # --------------------------------------------------------
    # Detection Engine
    # --------------------------------------------------------

    alerts = detection_engine.analyze(event)


    # --------------------------------------------------------
    # Save alerts
    # --------------------------------------------------------

    for alert in alerts:

        save_alert(
            alert,
            datetime.now(timezone.utc).isoformat(),
        )


    # --------------------------------------------------------
    # Real-time WebSocket broadcast
    # --------------------------------------------------------

    await manager.broadcast(
        {
            "type": "SECURITY_EVENT",

            "event": {
                "timestamp": event.timestamp.isoformat(),
                "event_type": event.event_type,
                "source_ip": event.source_ip,
                "username": event.username,
                "status": event.status,
                "message": event.message,
                "destination_port": event.destination_port,
            },

            "alerts": alerts,
        }
    )


    return {
        "event_received": True,
        "alerts": alerts,
    }


# ============================================================
# GET EVENTS
# ============================================================

@app.get("/events")
def get_events():

    connection = sqlite3.connect("sentinelx.db")
    connection.row_factory = sqlite3.Row

    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            id,
            timestamp,
            event_type,
            source_ip,
            username,
            status,
            message,
            destination_port
        FROM events
        ORDER BY id DESC
        """
    )

    rows = cursor.fetchall()

    connection.close()

    events = [dict(row) for row in rows]

    return {
        "count": len(events),
        "events": events,
    }


# ============================================================
# GET ALERTS
# ============================================================

@app.get("/alerts")
def get_alerts():

    connection = sqlite3.connect("sentinelx.db")
    connection.row_factory = sqlite3.Row

    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT
            id,
            alert_type,
            severity,
            source_ip,
            attempts,
            ports_scanned,
            message,
            created_at
        FROM alerts
        ORDER BY id DESC
        """
    )

    rows = cursor.fetchall()

    connection.close()

    alerts = []

    for row in rows:

        alert = dict(row)

        # Frontend expects "type"
        alert["type"] = alert.pop("alert_type")

        alerts.append(alert)

    return {
        "count": len(alerts),
        "alerts": alerts,
    }


# ============================================================
# STATISTICS
# ============================================================

@app.get("/stats")
def get_stats():

    connection = sqlite3.connect("sentinelx.db")
    connection.row_factory = sqlite3.Row

    cursor = connection.cursor()


    # --------------------------------------------------------
    # Total events
    # --------------------------------------------------------

    cursor.execute(
        "SELECT COUNT(*) AS count FROM events"
    )

    total_events = cursor.fetchone()["count"]


    # --------------------------------------------------------
    # Total alerts
    # --------------------------------------------------------

    cursor.execute(
        "SELECT COUNT(*) AS count FROM alerts"
    )

    total_alerts = cursor.fetchone()["count"]


    # --------------------------------------------------------
    # High severity
    # --------------------------------------------------------

    cursor.execute(
        """
        SELECT COUNT(*) AS count
        FROM alerts
        WHERE severity = 'HIGH'
        """
    )

    high_severity = cursor.fetchone()["count"]


    # --------------------------------------------------------
    # Medium severity
    # --------------------------------------------------------

    cursor.execute(
        """
        SELECT COUNT(*) AS count
        FROM alerts
        WHERE severity = 'MEDIUM'
        """
    )

    medium_severity = cursor.fetchone()["count"]


    # --------------------------------------------------------
    # Brute force
    # --------------------------------------------------------

    cursor.execute(
        """
        SELECT COUNT(*) AS count
        FROM alerts
        WHERE alert_type = 'BRUTE_FORCE'
        """
    )

    brute_force = cursor.fetchone()["count"]


    # --------------------------------------------------------
    # Port scan
    # --------------------------------------------------------

    cursor.execute(
        """
        SELECT COUNT(*) AS count
        FROM alerts
        WHERE alert_type = 'PORT_SCAN'
        """
    )

    port_scan = cursor.fetchone()["count"]


    # --------------------------------------------------------
    # Event types
    # --------------------------------------------------------

    cursor.execute(
        """
        SELECT
            event_type AS type,
            COUNT(*) AS count
        FROM events
        GROUP BY event_type
        ORDER BY count DESC
        """
    )

    event_types = [
        dict(row)
        for row in cursor.fetchall()
    ]


    # --------------------------------------------------------
    # Alert types
    # --------------------------------------------------------

    cursor.execute(
        """
        SELECT
            alert_type AS type,
            COUNT(*) AS count
        FROM alerts
        GROUP BY alert_type
        ORDER BY count DESC
        """
    )

    alert_types = [
        dict(row)
        for row in cursor.fetchall()
    ]


    # --------------------------------------------------------
    # Severity distribution
    # --------------------------------------------------------

    cursor.execute(
        """
        SELECT
            severity,
            COUNT(*) AS count
        FROM alerts
        GROUP BY severity
        ORDER BY count DESC
        """
    )

    severity_distribution = [
        dict(row)
        for row in cursor.fetchall()
    ]


    # --------------------------------------------------------
    # Top source IPs
    # --------------------------------------------------------

    cursor.execute(
        """
        SELECT
            source_ip,
            COUNT(*) AS count
        FROM events
        GROUP BY source_ip
        ORDER BY count DESC
        LIMIT 10
        """
    )

    top_source_ips = [
        dict(row)
        for row in cursor.fetchall()
    ]


    connection.close()


    return {

        "total_events": total_events,

        "total_alerts": total_alerts,

        "high_severity": high_severity,

        "medium_severity": medium_severity,

        "brute_force": brute_force,

        "port_scan": port_scan,

        "event_types": event_types,

        "alert_types": alert_types,

        "severity_distribution": severity_distribution,

        "top_source_ips": top_source_ips,
    }


# ============================================================
# AI ANALYST
# ============================================================

@app.post("/ai/analyze")
def analyze_alert(alert: dict):

    analysis = ai_analyst.analyze_alert(alert)

    return {

        "success": True,

        "alert": alert,

        "analysis": analysis,
    }