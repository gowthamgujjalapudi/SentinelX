class AIAnalyst:
    def analyze_alert(self, alert):
        alert_type = alert.get("type")
        severity = alert.get("severity")
        source_ip = alert.get("source_ip")

        if alert_type == "BRUTE_FORCE":
            attempts = alert.get("attempts", 0)

            return {
                "summary": (
                    f"Multiple failed authentication attempts detected "
                    f"from {source_ip}."
                ),
                "analysis": (
                    f"The source IP {source_ip} generated {attempts} "
                    f"failed login attempts within a short period. "
                    "This behavior may indicate a credential "
                    "brute-force attack."
                ),
                "severity": severity,
                "recommendations": [
                    "Investigate the source IP.",
                    "Review affected user accounts.",
                    "Check authentication logs for additional activity.",
                    "Consider temporarily blocking the source IP if malicious activity is confirmed."
                ]
            }

        if alert_type == "PORT_SCAN":
            ports_scanned = alert.get("ports_scanned", 0)

            return {
                "summary": (
                    f"Network reconnaissance activity detected "
                    f"from {source_ip}."
                ),
                "analysis": (
                    f"The source IP {source_ip} contacted "
                    f"{ports_scanned} different destination ports "
                    "within a short period. This behavior may indicate "
                    "port scanning or network reconnaissance."
                ),
                "severity": severity,
                "recommendations": [
                    "Investigate the source IP.",
                    "Review which services were targeted.",
                    "Check firewall and network logs.",
                    "Determine whether the scanning activity is authorized."
                ]
            }

        return {
            "summary": "Security alert detected.",
            "analysis": "No specific analysis rule is available for this alert type.",
            "severity": severity,
            "recommendations": [
                "Review the associated security events.",
                "Investigate the source IP.",
                "Check surrounding system and network activity."
            ]
        }