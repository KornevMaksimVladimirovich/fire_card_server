from fastapi import APIRouter, HTTPException, status
from app.models import RTPModel
from app import crud
from typing import List


router = APIRouter(prefix="/api", tags=["rtp"])

# @router.get("/rtp")
# async def get_rtp_list():
#     return crud.get_list_rtp()


# @router.post("/rtp")
# async def create_rtp(rtp: RTPModel):
#     new_id = crud.create_rtp(rtp)
#     return {"id": new_id}

@router.get("/rtp")
async def get_rtp_list():
    return crud.get_list_rtp()

@router.post("/rtp", status_code=status.HTTP_201_CREATED)
async def create_rtp(rtp: RTPModel):
    new_id = crud.create_rtp(rtp)
    return {"id": new_id}

@router.put("/rtp/{rtp_id}")
async def update_rtp(rtp_id: int, rtp: RTPModel):
    updated = crud.update_rtp(rtp_id, rtp)
    if updated is None:
        raise HTTPException(status_code=404, detail="RTP record not found")
    return updated

@router.delete("/rtp/{rtp_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_rtp(rtp_id: int):
    # TODO обдумать удаление, удаленный РТП может быть в существующей карточке
    deleted = crud.delete_rtp(rtp_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="RTP record not found")
    return None  # или просто return, так как статус 204 не подразумевает тела ответа

