from pydantic import BaseModel
from datetime import datetime


class SecurityEvent(BaseModel):
    timestamp: datetime
    event_type: str
    source_ip: str
    username: str | None = None
    status: str
    message: str
    destination_port: int | None = None