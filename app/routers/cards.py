from fastapi import APIRouter, HTTPException
from app.models import CardFireModel
from app import crud
from typing import List

router = APIRouter(prefix="/api", tags=["cards"])
# , response_model=List[CardFireModel]
@router.get("/cards")
async def get_cards():
    return crud.list_cards()


@router.get("/card/{card_id}")
async def get_card(card_id: int):
    card = crud.get_card(card_id)
    if card is None:
        raise HTTPException(status_code=404, detail="Card not found")
    return card

@router.post("/card")
async def create_card(card: CardFireModel):
    new_id = crud.create_card(card)
    return {"id": new_id}

@router.put("/card/{card_id}")
async def update_card(card_id: int, card: CardFireModel):
    success = crud.update_card(card_id, card)
    if not success:
        raise HTTPException(status_code=404, detail="Card not found")
    return {"ok": True}