import sqlite3
import json
from contextlib import contextmanager
from pathlib import Path
from app.config import DB_PATH




@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS cards_fires (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                number_card INTEGER,
                date_fire TEXT,
                adress TEXT,
                full_data TEXT,
                is_delete INTEGER DEFAULT 0
            )
        """)
        conn.commit()
        conn.execute("""
            CREATE TABLE IF NOT EXISTS rtp (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                rank TEXT,
                rtp_officer_category TEXT,
                post TEXT
            )
        """)
        conn.commit()

    