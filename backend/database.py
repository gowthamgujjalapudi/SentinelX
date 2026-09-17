import sqlite3

DATABASE_NAME = "sentinelx.db"


def get_connection():
    return sqlite3.connect(DATABASE_NAME)


def initialize_database():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            event_type TEXT NOT NULL,
            source_ip TEXT NOT NULL,
            username TEXT,
            status TEXT NOT NULL,
            message TEXT NOT NULL,
            destination_port INTEGER
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            alert_type TEXT NOT NULL,
            severity TEXT NOT NULL,
            source_ip TEXT NOT NULL,
            attempts INTEGER,
            ports_scanned INTEGER,
            message TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    connection.commit()
    connection.close()


def save_event(event):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO events (
            timestamp,
            event_type,
            source_ip,
            username,
            status,
            message,
            destination_port
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        event.timestamp.isoformat(),
        event.event_type,
        event.source_ip,
        event.username,
        event.status,
        event.message,
        event.destination_port
    ))

    connection.commit()
    connection.close()


def save_alert(alert, created_at):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO alerts (
            alert_type,
            severity,
            source_ip,
            attempts,
            ports_scanned,
            message,
            created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        alert["type"],
        alert["severity"],
        alert["source_ip"],
        alert.get("attempts"),
        alert.get("ports_scanned"),
        alert["message"],
        created_at
    ))

    connection.commit()
    connection.close()