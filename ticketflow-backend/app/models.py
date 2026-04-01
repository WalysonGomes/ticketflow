from datetime import datetime, timezone
from typing import Literal, Optional

from pydantic import BaseModel, Field


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Ticket(BaseModel):
    id: Optional[str] = None
    title: str = Field(min_length=1, max_length=120)
    description: str = Field(min_length=1)
    requester: str = Field(min_length=1)
    status: Literal["open", "in_progress", "closed"] = "open"
    priority: Literal["low", "medium", "high"] = "medium"
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)
