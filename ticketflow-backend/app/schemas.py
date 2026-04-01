from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field


class TicketCreate(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    description: str = Field(min_length=1)
    requester: str = Field(min_length=1)
    status: Literal["open", "in_progress", "closed"] = "open"
    priority: Literal["low", "medium", "high"] = "medium"


class TicketUpdate(BaseModel):
    status: Optional[Literal["open", "in_progress", "closed"]] = None
    priority: Optional[Literal["low", "medium", "high"]] = None


class TicketResponse(BaseModel):
    id: str
    title: str
    description: str
    requester: str
    status: Literal["open", "in_progress", "closed"]
    priority: Literal["low", "medium", "high"]
    created_at: datetime
    updated_at: datetime
