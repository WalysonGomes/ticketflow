import sqlite3

from fastapi.testclient import TestClient
import pytest

from app import database
from app.main import app


@pytest.fixture()
def client(monkeypatch: pytest.MonkeyPatch, tmp_path: pytest.TempPathFactory) -> TestClient:
    db_path = tmp_path / "ticketflow-test.db"
    monkeypatch.setattr(database, "DATABASE_PATH", db_path)

    with TestClient(app) as test_client:
        yield test_client


def _create_ticket(client: TestClient, **overrides):
    payload = {
        "title": "Erro ao acessar painel",
        "description": "Ao clicar em Relatorios, a pagina fica em branco.",
        "requester": "Ana Paula",
        "priority": "high",
    }
    payload.update(overrides)

    response = client.post("/tickets", json=payload)
    assert response.status_code == 201
    return response.json()


def test_create_ticket_returns_prd_contract(client: TestClient) -> None:
    response = client.post(
        "/tickets",
        json={
            "title": "Erro ao acessar painel administrativo",
            "description": "Ao clicar em Relatorios, a pagina fica em branco.",
            "requester": "Ana Paula",
            "priority": "high",
        },
    )

    assert response.status_code == 201
    body = response.json()

    assert set(body.keys()) == {
        "id",
        "title",
        "description",
        "requester",
        "status",
        "priority",
        "created_at",
        "updated_at",
    }
    assert body["title"] == "Erro ao acessar painel administrativo"
    assert body["description"] == "Ao clicar em Relatorios, a pagina fica em branco."
    assert body["requester"] == "Ana Paula"
    assert body["status"] == "open"
    assert body["priority"] == "high"


def test_create_ticket_invalid_payload_returns_422(client: TestClient) -> None:
    response = client.post(
        "/tickets",
        json={
            "title": "Titulo valido",
            "description": "Descricao valida",
            "requester": "Solicitante",
            "priority": "urgent",
        },
    )

    assert response.status_code == 422


def test_create_ticket_domain_violation_returns_409(client: TestClient) -> None:
    response = client.post(
        "/tickets",
        json={
            "title": "   ",
            "description": "Descricao valida",
            "requester": "Solicitante",
            "priority": "medium",
        },
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "title is required"


def test_list_tickets_returns_newest_first(client: TestClient) -> None:
    first = _create_ticket(client, title="Primeiro")
    second = _create_ticket(client, title="Segundo")

    response = client.get("/tickets")

    assert response.status_code == 200
    body = response.json()
    assert [ticket["id"] for ticket in body] == [second["id"], first["id"]]


def test_get_ticket_by_id_returns_ticket(client: TestClient) -> None:
    created = _create_ticket(client)

    response = client.get(f"/tickets/{created['id']}")

    assert response.status_code == 200
    assert response.json()["id"] == created["id"]


def test_get_ticket_missing_returns_404(client: TestClient) -> None:
    response = client.get("/tickets/non-existent-id")

    assert response.status_code == 404
    assert response.json()["detail"] == "ticket not found"


def test_patch_ticket_updates_status_and_priority(client: TestClient) -> None:
    created = _create_ticket(client, priority="medium")

    response = client.patch(
        f"/tickets/{created['id']}",
        json={"status": "in_progress", "priority": "low"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "in_progress"
    assert body["priority"] == "low"
    assert body["updated_at"] != created["updated_at"]


def test_patch_ticket_domain_violation_returns_409(client: TestClient) -> None:
    created = _create_ticket(client)
    move_in_progress = client.patch(
        f"/tickets/{created['id']}",
        json={"status": "in_progress"},
    )
    move_closed = client.patch(
        f"/tickets/{created['id']}",
        json={"status": "closed"},
    )

    assert move_in_progress.status_code == 200
    assert move_closed.status_code == 200

    response = client.patch(
        f"/tickets/{created['id']}",
        json={"status": "open"},
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "closed ticket cannot be reopened"


def test_patch_ticket_missing_returns_404(client: TestClient) -> None:
    response = client.patch("/tickets/non-existent-id", json={"status": "in_progress"})

    assert response.status_code == 404
    assert response.json()["detail"] == "ticket not found"


def test_patch_ticket_invalid_payload_returns_422(client: TestClient) -> None:
    created = _create_ticket(client)

    response = client.patch(
        f"/tickets/{created['id']}",
        json={"priority": "urgent"},
    )

    assert response.status_code == 422


def test_delete_ticket_removes_record(client: TestClient) -> None:
    created = _create_ticket(client)

    delete_response = client.delete(f"/tickets/{created['id']}")
    get_response = client.get(f"/tickets/{created['id']}")

    assert delete_response.status_code == 204
    assert get_response.status_code == 404


def test_delete_ticket_missing_returns_404(client: TestClient) -> None:
    response = client.delete("/tickets/non-existent-id")

    assert response.status_code == 404
    assert response.json()["detail"] == "ticket not found"


def test_docs_include_all_ticket_routes(client: TestClient) -> None:
    response = client.get("/openapi.json")

    assert response.status_code == 200
    paths = response.json()["paths"]

    assert "/tickets" in paths
    assert "post" in paths["/tickets"]
    assert "get" in paths["/tickets"]
    assert "/tickets/{ticket_id}" in paths
    assert "get" in paths["/tickets/{ticket_id}"]
    assert "patch" in paths["/tickets/{ticket_id}"]
    assert "delete" in paths["/tickets/{ticket_id}"]


def test_create_ticket_works_with_legacy_integer_id_schema(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: pytest.TempPathFactory,
) -> None:
    db_path = tmp_path / "legacy-ticketflow.db"
    monkeypatch.setattr(database, "DATABASE_PATH", db_path)

    with sqlite3.connect(db_path) as connection:
        connection.execute(
            """
            CREATE TABLE tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                status TEXT NOT NULL DEFAULT 'aberto',
                priority TEXT NOT NULL DEFAULT 'media',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        connection.commit()

    with TestClient(app) as test_client:
        response = test_client.post(
            "/tickets",
            json={
                "title": "Compatibilidade de id legado",
                "description": "Valida insert contra schema com id integer.",
                "requester": "Equipe Backend",
                "priority": "high",
            },
        )

    assert response.status_code == 201
    body = response.json()
    assert isinstance(body["id"], str)
    assert body["status"] == "open"
