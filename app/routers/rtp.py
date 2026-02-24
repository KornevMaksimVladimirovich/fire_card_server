from fastapi import APIRouter, HTTPException
from app.models import RTPModel
from app import crud
from typing import List


# prefix="/rtp",
router = APIRouter(prefix="/api", tags=["rtp"])

@router.get("/rtp")
async def get_rtp_list():
    return crud.get_list_rtp()

# @router.post("/rtp")
# async def create_rtp(rtp: RTPModel):
#     return crud.create_rtp(rtp)

@router.post("/rtp")
async def create_rtp(rtp: RTPModel):
    new_id = crud.create_rtp(rtp)
    return {"id": new_id}