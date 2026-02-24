from fastapi import APIRouter, HTTPException
import json
from typing import List
from app.config import JSON_PATH

# prefix="/rtp",
router = APIRouter(prefix="/api", tags=["parametres"])

@router.get("/parameters")
async def get_parametres():
    with open(JSON_PATH) as f:
        return json.load(f)
