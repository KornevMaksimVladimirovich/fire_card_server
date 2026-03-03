import json
from typing import Optional
from app.database import get_db
from app.models.card import CardFireModel
from app.models import RTPModel
from app.references import get_name, build_code_tables



def create_card(card: CardFireModel) -> int:
    with get_db() as conn:
        cur = conn.execute(
            "INSERT INTO cards_fires (number_card, date_fire, adress, full_data) VALUES (?, ?, ?, ?)",
            (
                card.obj_fire.number_card,
                str(card.processing_FF.detection_date) if card.processing_FF.detection_date else None,
                card.obj_fire.adress,
                card.model_dump_json()
            )
        )
        conn.commit()
        return cur.lastrowid

def get_card(card_id: int) -> dict:
    with get_db() as conn:
        row = conn.execute("SELECT full_data FROM cards_fires WHERE id = ?", (card_id,)).fetchone()
        if row is None:
            return None
        card_dict = json.loads(row["full_data"])
        
        return card_dict

def update_card(card_id: int, card: CardFireModel) -> bool:
    with get_db() as conn:
        cur = conn.execute(
            "UPDATE cards_fires SET number_card=?, date_fire=?, adress=?, full_data=? WHERE id=?",
            (
                card.obj_fire.number_card,
                str(card.processing_FF.detection_date) if card.processing_FF.detection_date else None,
                card.obj_fire.adress,
                card.model_dump_json(),
                card_id
            )
        )
        conn.commit()
        return cur.rowcount > 0

def list_cards():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, number_card, date_fire, adress FROM cards_fires WHERE is_delete = 0 ORDER BY id DESC"
        ).fetchall()
        return [dict(row) for row in rows]
    
def create_rtp(rtp: RTPModel) -> int:
    with get_db() as conn:
        print(rtp)
        cur = conn.execute(
            "INSERT INTO rtp (name, rank, rtp_officer_category, post) VALUES (?, ?, ?, ?)",
            (rtp.name, rtp.rank, rtp.rtp_officer_category, rtp.post)
        )
        print(90)
        conn.commit()
        return cur.lastrowid
    
def get_list_rtp():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, name, rank, rtp_officer_category, post FROM rtp ORDER BY id DESC"
        ).fetchall()
        # print(rows)
        return [dict(row) for row in rows]
    
def get_rtp(rtp_id: int) -> dict:
    with get_db() as conn:
        row = conn.execute("SELECT name, rank, post FROM rtp WHERE id = ?", (rtp_id,)).fetchone()
        return row
    
def update_rtp(rtp_id: int, rtp: RTPModel) -> Optional[dict]:
    """
    Обновляет запись RTP по ID.
    Возвращает обновлённую запись в виде словаря или None, если запись не найдена.
    """
    with get_db() as conn:
        cur = conn.execute(
            "UPDATE rtp SET name=?, rank=?, rtp_officer_category=?, post=? WHERE id=?",
            (rtp.name, rtp.rank, rtp.rtp_officer_category, rtp.post, rtp_id)
        )
        conn.commit()
        if cur.rowcount == 0:
            return None
        # Получаем обновлённую запись
        row = conn.execute(
            "SELECT id, name, rank, rtp_officer_category, post FROM rtp WHERE id = ?",
            (rtp_id,)
        ).fetchone()
        return dict(row) if row else None


def delete_rtp(rtp_id: int) -> bool:
    """
    Удаляет запись RTP по ID.
    Возвращает True, если запись была удалена, иначе False.
    """
    with get_db() as conn:
        cur = conn.execute("DELETE FROM rtp WHERE id = ?", (rtp_id,))
        conn.commit()
        return cur.rowcount > 0