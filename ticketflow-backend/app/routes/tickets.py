from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, HTTPException, status

from ..database import get_session
from ..schemas import TicketCreate, TicketResponse, TicketUpdate
from ..services.ticket_rules import (
    DomainRuleViolation,
    apply_ticket_updates,
    ensure_valid_priority,
    validate_ticket_content,
)

router = APIRouter(prefix="/tickets", tags=["tickets"])


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _to_datetime(value: str) -> datetime:
    return datetime.fromisoformat(value)


def _ticket_from_row(row) -> TicketResponse:
    return TicketResponse(
        id=row["id"],
        title=row["title"],
        description=row["description"],
        requester=row["requester"],
        status=row["status"],
        priority=row["priority"],
        created_at=_to_datetime(row["created_at"]),
        updated_at=_to_datetime(row["updated_at"]),
    )


@router.post("", response_model=TicketResponse, status_code=status.HTTP_201_CREATED)
def create_ticket(payload: TicketCreate) -> TicketResponse:
    try:
        normalized_content = validate_ticket_content(
            title=payload.title,
            description=payload.description,
            requester=payload.requester,
        )
        priority = ensure_valid_priority(payload.priority)
    except DomainRuleViolation as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc

    now_iso = _utc_now_iso()
    ticket_id = str(uuid4())

    with get_session() as connection:
        connection.execute(
            """
            INSERT INTO tickets (id, title, description, requester, status, priority, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                ticket_id,
                normalized_content["title"],
                normalized_content["description"],
                normalized_content["requester"],
                "open",
                priority,
                now_iso,
                now_iso,
            ),
        )
        row = connection.execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        connection.commit()

    return _ticket_from_row(row)


@router.get("", response_model=list[TicketResponse])
def list_tickets() -> list[TicketResponse]:
    with get_session() as connection:
        rows = connection.execute(
            "SELECT * FROM tickets ORDER BY created_at DESC"
        ).fetchall()

    return [_ticket_from_row(row) for row in rows]


@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket(ticket_id: str) -> TicketResponse:
    with get_session() as connection:
        row = connection.execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()

    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="ticket not found")

    return _ticket_from_row(row)


@router.patch("/{ticket_id}", response_model=TicketResponse)
def update_ticket(ticket_id: str, payload: TicketUpdate) -> TicketResponse:
    with get_session() as connection:
        row = connection.execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="ticket not found")

        try:
            updates = apply_ticket_updates(
                current_status=row["status"],
                new_status=payload.status,
                new_priority=payload.priority,
            )
        except DomainRuleViolation as exc:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc

        if updates:
            updates["updated_at"] = _utc_now_iso()
            set_clause = ", ".join(f"{column} = ?" for column in updates)
            params = tuple(updates.values()) + (ticket_id,)
            connection.execute(
                f"UPDATE tickets SET {set_clause} WHERE id = ?",
                params,
            )
            connection.commit()

        refreshed_row = connection.execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()

    return _ticket_from_row(refreshed_row)


@router.delete("/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ticket(ticket_id: str) -> None:
    with get_session() as connection:
        row = connection.execute("SELECT id FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="ticket not found")

        connection.execute("DELETE FROM tickets WHERE id = ?", (ticket_id,))
        connection.commit()
