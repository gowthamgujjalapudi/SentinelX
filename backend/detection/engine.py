from collections import defaultdict
from datetime import timedelta
from models.security_event import SecurityEvent


class DetectionEngine:

    def __init__(self):
        self.failed_logins = defaultdict(list)
        self.port_connections = defaultdict(list)

        # Track whether an alert is already active
        # for a particular source IP.
        self.brute_force_alerted = set()
        self.port_scan_alerted = set()

    def analyze(self, event: SecurityEvent):

        alerts = []

        # =========================================
        # BRUTE FORCE DETECTION
        # =========================================

        if event.event_type == "LOGIN_FAILURE":

            ip = event.source_ip

            self.failed_logins[ip].append(event.timestamp)

            cutoff_time = event.timestamp - timedelta(minutes=5)

            self.failed_logins[ip] = [
                timestamp
                for timestamp in self.failed_logins[ip]
                if timestamp >= cutoff_time
            ]

            attempts = len(self.failed_logins[ip])

            # Generate only one alert while the
            # brute-force condition remains active.
            if attempts >= 5 and ip not in self.brute_force_alerted:

                alerts.append({
                    "type": "BRUTE_FORCE",
                    "severity": "HIGH",
                    "source_ip": ip,
                    "attempts": attempts,
                    "message": (
                        f"Possible brute-force attack detected from "
                        f"{ip}: {attempts} failed login attempts "
                        f"within 5 minutes"
                    )
                })

                self.brute_force_alerted.add(ip)

        # =========================================
        # PORT SCAN DETECTION
        # =========================================

        if event.event_type == "PORT_CONNECTION":

            ip = event.source_ip

            if event.destination_port is not None:

                self.port_connections[ip].append(
                    (
                        event.timestamp,
                        event.destination_port
                    )
                )

            cutoff_time = event.timestamp - timedelta(minutes=1)

            self.port_connections[ip] = [
                connection
                for connection in self.port_connections[ip]
                if connection[0] >= cutoff_time
            ]

            unique_ports = {
                port
                for _, port in self.port_connections[ip]
            }

            # Generate only one alert while the
            # port-scan condition remains active.
            if (
                len(unique_ports) >= 10
                and ip not in self.port_scan_alerted
            ):

                alerts.append({
                    "type": "PORT_SCAN",
                    "severity": "MEDIUM",
                    "source_ip": ip,
                    "ports_scanned": len(unique_ports),
                    "message": (
                        f"Possible port scan detected from "
                        f"{ip}: {len(unique_ports)} different "
                        f"ports contacted within 1 minute"
                    )
                })

                self.port_scan_alerted.add(ip)

        return alerts