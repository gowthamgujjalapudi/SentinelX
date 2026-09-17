import requests
import time
import re
from datetime import datetime


API_URL = "http://127.0.0.1:8000/events"

LOG_FILE = "auth.log"


def parse_auth_log(line):
    """
    Parse Linux-style SSH authentication logs.
    """

    # Example:
    # Sep 17 02:30:01 sentinel sshd[1001]:
    # Failed password for admin from 192.168.10.50 port 22

    failed_pattern = re.search(
        r"^(\w{3})\s+(\d{1,2})\s+(\d{2}:\d{2}:\d{2}).*"
        r"Failed password for (\S+) from "
        r"(\d+\.\d+\.\d+\.\d+) port (\d+)",
        line
    )

    if failed_pattern:

        month = failed_pattern.group(1)
        day = failed_pattern.group(2)
        time_value = failed_pattern.group(3)
        username = failed_pattern.group(4)
        source_ip = failed_pattern.group(5)
        port = int(failed_pattern.group(6))

        current_year = datetime.now().year

        timestamp = datetime.strptime(
            f"{current_year} {month} {day} {time_value}",
            "%Y %b %d %H:%M:%S"
        )

        return {
            "timestamp": timestamp.isoformat(),
            "event_type": "LOGIN_FAILURE",
            "source_ip": source_ip,
            "username": username,
            "status": "FAILED",
            "message": "SSH authentication failed",
            "destination_port": port
        }


    # -----------------------------------------
    # SUCCESSFUL SSH LOGIN
    # -----------------------------------------

    success_pattern = re.search(
        r"^(\w{3})\s+(\d{1,2})\s+(\d{2}:\d{2}:\d{2}).*"
        r"Accepted password for (\S+) from "
        r"(\d+\.\d+\.\d+\.\d+) port (\d+)",
        line
    )

    if success_pattern:

        month = success_pattern.group(1)
        day = success_pattern.group(2)
        time_value = success_pattern.group(3)
        username = success_pattern.group(4)
        source_ip = success_pattern.group(5)
        port = int(success_pattern.group(6))

        current_year = datetime.now().year

        timestamp = datetime.strptime(
            f"{current_year} {month} {day} {time_value}",
            "%Y %b %d %H:%M:%S"
        )

        return {
            "timestamp": timestamp.isoformat(),
            "event_type": "LOGIN_SUCCESS",
            "source_ip": source_ip,
            "username": username,
            "status": "SUCCESS",
            "message": "SSH authentication successful",
            "destination_port": port
        }


    return None


def send_event(event):

    try:

        response = requests.post(
            API_URL,
            json=event
        )

        if response.status_code == 200:

            result = response.json()

            print(
                f"[SENT] {event['event_type']} "
                f"| {event['source_ip']} "
                f"| user={event['username']}"
            )

            for alert in result.get("alerts", []):

                print(
                    f"  🚨 ALERT: "
                    f"{alert['type']} "
                    f"| {alert['severity']}"
                )

            return True

        print(
            f"[ERROR] API returned "
            f"{response.status_code}"
        )

        return False


    except requests.exceptions.ConnectionError:

        print(
            "[ERROR] Cannot connect to "
            "SentinelX backend."
        )

        return False


def collect_logs():

    print("===================================")
    print(" SENTINELX AUTH LOG COLLECTOR")
    print("===================================")

    print(f"Watching: {LOG_FILE}")
    print(f"Sending to: {API_URL}")
    print()

    print("Waiting for new authentication events...")
    print("Press CTRL+C to stop.")
    print()


    with open(LOG_FILE, "r") as file:

        # Start from the end.
        # Existing logs won't be duplicated.
        file.seek(0, 2)

        while True:

            line = file.readline()

            if not line:

                time.sleep(1)

                continue


            if not line.strip():

                continue


            event = parse_auth_log(line)


            if event is None:

                print("[SKIPPED] Unsupported log format")

                continue


            send_event(event)


if __name__ == "__main__":

    collect_logs()