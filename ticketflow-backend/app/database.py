import sqlite3
from contextlib import contextmanager
from pathlib import Path

DATABASE_PATH = Path("ticketflow.db")


def create_db_and_tables() -> None:
    with sqlite3.connect(DATABASE_PATH) as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS tickets (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                requester TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'closed')),
                priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        _ensure_ticket_columns(connection)
        _ensure_ticket_id_text_primary_key(connection)
        connection.execute("UPDATE tickets SET status = 'open' WHERE status = 'aberto'")
        connection.execute("UPDATE tickets SET priority = 'medium' WHERE priority = 'media'")
        connection.commit()


def _ensure_ticket_columns(connection: sqlite3.Connection) -> None:
    existing_columns = {
        row[1] for row in connection.execute("PRAGMA table_info(tickets)").fetchall()
    }

    if "requester" not in existing_columns:
        connection.execute(
            "ALTER TABLE tickets ADD COLUMN requester TEXT NOT NULL DEFAULT 'unknown'"
        )


def _ensure_ticket_id_text_primary_key(connection: sqlite3.Connection) -> None:
    table_info = connection.execute("PRAGMA table_info(tickets)").fetchall()
    id_column = next((row for row in table_info if row[1] == "id"), None)

    if id_column is None:
        return

    id_type = (id_column[2] or "").strip().upper()
    if id_type == "TEXT":
        return

    connection.execute(
        """
        CREATE TABLE tickets__normalized (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            requester TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'closed')),
            priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
        """
    )

    connection.execute(
        """
        INSERT INTO tickets__normalized (id, title, description, requester, status, priority, created_at, updated_at)
        SELECT
            CAST(id AS TEXT),
            COALESCE(title, ''),
            COALESCE(description, ''),
            COALESCE(requester, 'unknown'),
            CASE WHEN status = 'aberto' THEN 'open' ELSE COALESCE(status, 'open') END,
            CASE WHEN priority = 'media' THEN 'medium' ELSE COALESCE(priority, 'medium') END,
            COALESCE(created_at, updated_at, datetime('now')),
            COALESCE(updated_at, created_at, datetime('now'))
        FROM tickets
        """
    )

    connection.execute("DROP TABLE tickets")
    connection.execute("ALTER TABLE tickets__normalized RENAME TO tickets")


@contextmanager
def get_session():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
    finally:
        connection.close()
