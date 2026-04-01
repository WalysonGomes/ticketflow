from typing import Optional


ALLOWED_STATUSES = ("open", "in_progress", "closed")
ALLOWED_PRIORITIES = ("low", "medium", "high")

_STATUS_ORDER = {"open": 0, "in_progress": 1, "closed": 2}


class DomainRuleViolation(ValueError):
    pass


def validate_ticket_content(*, title: str, description: str, requester: str) -> dict[str, str]:
    normalized_title = _normalize_required_text("title", title)
    if len(normalized_title) > 120:
        raise DomainRuleViolation("title must have at most 120 characters")

    return {
        "title": normalized_title,
        "description": _normalize_required_text("description", description),
        "requester": _normalize_required_text("requester", requester),
    }


def ensure_valid_priority(priority: str) -> str:
    if priority not in ALLOWED_PRIORITIES:
        raise DomainRuleViolation("priority must be one of: low, medium, high")
    return priority


def ensure_status_transition(*, current_status: str, new_status: str) -> str:
    _ensure_known_status(current_status)
    _ensure_known_status(new_status)

    if current_status == "closed" and new_status != "closed":
        raise DomainRuleViolation("closed ticket cannot be reopened")

    if _STATUS_ORDER[new_status] < _STATUS_ORDER[current_status]:
        raise DomainRuleViolation("status can only move forward")

    return new_status


def apply_ticket_updates(
    *,
    current_status: str,
    new_status: Optional[str] = None,
    new_priority: Optional[str] = None,
) -> dict[str, str]:
    updates: dict[str, str] = {}

    if new_status is not None:
        updates["status"] = ensure_status_transition(
            current_status=current_status,
            new_status=new_status,
        )

    if new_priority is not None:
        updates["priority"] = ensure_valid_priority(new_priority)

    return updates


def _ensure_known_status(status: str) -> None:
    if status not in ALLOWED_STATUSES:
        raise DomainRuleViolation("status must be one of: open, in_progress, closed")


def _normalize_required_text(field_name: str, value: str) -> str:
    normalized = value.strip()
    if not normalized:
        raise DomainRuleViolation(f"{field_name} is required")
    return normalized
