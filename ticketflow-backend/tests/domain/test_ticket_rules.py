import pytest
from pydantic import ValidationError

from app.schemas import TicketCreate
from app.services.ticket_rules import (
    DomainRuleViolation,
    apply_ticket_updates,
    ensure_status_transition,
    validate_ticket_content,
)


def test_ticket_create_schema_accepts_valid_payload() -> None:
    ticket = TicketCreate(
        title="Erro ao acessar painel administrativo",
        description="Ao clicar em Relatorios, a pagina fica em branco.",
        requester="Ana Paula",
        priority="high",
    )

    assert ticket.status == "open"
    assert ticket.priority == "high"


def test_ticket_create_schema_rejects_title_above_120_chars() -> None:
    with pytest.raises(ValidationError):
        TicketCreate(
            title="x" * 121,
            description="Descricao valida",
            requester="Solicitante",
        )


@pytest.mark.parametrize(
    ("field_name", "value"),
    [
        ("title", "   "),
        ("description", "   "),
        ("requester", "   "),
    ],
)
def test_validate_ticket_content_rejects_blank_required_fields(
    field_name: str,
    value: str,
) -> None:
    payload = {
        "title": "Titulo valido",
        "description": "Descricao valida",
        "requester": "Solicitante",
    }
    payload[field_name] = value

    with pytest.raises(DomainRuleViolation):
        validate_ticket_content(**payload)


def test_validate_ticket_content_normalizes_fields() -> None:
    normalized = validate_ticket_content(
        title="  Titulo  ",
        description="  Descricao  ",
        requester="  Solicitante  ",
    )

    assert normalized == {
        "title": "Titulo",
        "description": "Descricao",
        "requester": "Solicitante",
    }


def test_status_progression_allows_forward_flow() -> None:
    assert ensure_status_transition(current_status="open", new_status="in_progress") == "in_progress"
    assert ensure_status_transition(current_status="in_progress", new_status="closed") == "closed"


def test_status_regression_fails() -> None:
    with pytest.raises(DomainRuleViolation):
        ensure_status_transition(current_status="in_progress", new_status="open")


@pytest.mark.parametrize("next_status", ["open", "in_progress"])
def test_closed_ticket_cannot_reopen(next_status: str) -> None:
    with pytest.raises(DomainRuleViolation):
        ensure_status_transition(current_status="closed", new_status=next_status)


def test_apply_ticket_updates_validates_status_and_priority_together() -> None:
    updates = apply_ticket_updates(
        current_status="open",
        new_status="in_progress",
        new_priority="low",
    )

    assert updates == {"status": "in_progress", "priority": "low"}
