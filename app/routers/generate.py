from fastapi import APIRouter, HTTPException, Response, Depends
from fastapi.responses import FileResponse
from pydantic import BaseModel
from enum import Enum
from app import crud
from app.references import build_code_tables
from app.models import CardFireModel
from docxtpl import DocxTemplate
import io
import os
from pathlib import Path
from service.generate import extract_data, create_excel_card_fire, create_reports
from app.config import TEMPLATES_DIR
from app.dependencies import validate_card_dates


router = APIRouter(prefix="/api/generate", tags=["generate"])


class GenerateRequest(BaseModel):
    card_id: int
    template_name: str = "Рапорт по пожару"   # значение по умолчанию

class DocumentType(str, Enum):
    card_ff = "card_ff"
    report_ff = "report_ff"
    info_ff = "info_ff"
    lesson_plan_ff = "lesson_plan_ff"


TEMPLATE_SELECTION = {
    DocumentType.report_ff: 'Рапорт по пожару.docx',
    DocumentType.info_ff: 'Информация о пожаре.docx',
    DocumentType.lesson_plan_ff: 'КБД.docx'
}

@router.post("/docx/{id_author}/{type_document}")
async def generate_doc(
    id_author: int, 
    type_document: DocumentType, 
    card: CardFireModel = Depends(validate_card_dates)
):
   
    print(id_author)
    # TODO сделать класс Автор?
    author = crud.get_rtp(id_author)
    # print(author['name'], author['rank'], author['post'])
    if author is None:
        raise HTTPException(status_code=404, detail="Author not found")

    if type_document == DocumentType.card_ff:
        division, note = extract_data(card)
        path_to_template = TEMPLATES_DIR / 'example.xlsx'
        'template_card_firefighter.xlsx'
        return Response(
            content=create_excel_card_fire(card, division, note, path_to_template),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f"attachment; filename=card_fire.xlsx"}
        )
    path_to_template = TEMPLATES_DIR / TEMPLATE_SELECTION[type_document]
    division, note = extract_data(card)
    return Response(
        content=create_reports(card, author, path_to_template),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f"attachment; filename=report_fire.docx"}
    )