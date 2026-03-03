from pydantic import BaseModel, ConfigDict
from enum import Enum
from typing import List, Optional, Union
from datetime import date, time
from app.references import _code_tables


class Rank(str, Enum):
    """Звания внутренней службы"""
    CIVILIAN = ' ' # для вольнонаемных
    JUNIOR_SERGEANT = "младший сержант внутренней службы"
    SERGEANT = "сержант внутренней службы"
    SENIOR_SERGEANT = "старший сержант внутренней службы"
    ENSIGN = "прапорщик внутренней службы"
    SENIOR_ENSIGN = "старший прапорщик внутренней службы"
    LIEUTENANT = "лейтенант внутренней службы"
    SENIOR_LIEUTENANT = "старший лейтенант внутренней службы"
    CAPTAIN = "капитан внутренней службы"
    MAJOR = "майор внутренней службы"
    LIEUTENANT_COLONEL = "подполковник внутренней службы"
    COLONEL = "полковник внутренней службы"


rtp_officer_categories_list = _code_tables['rtp_officer_categories']['code'].to_list()
# print(rtp_officer_categories_list)
Rtp_Officer_Categories = Enum('Rtp_Officer_Categories', {f"OPT_{i}": str(val) for i, val in enumerate(rtp_officer_categories_list)})

class RTPModel(BaseModel):
    name: str
    rank: Rank
    rtp_officer_category: Rtp_Officer_Categories
    post: str

    model_config = ConfigDict(use_enum_values=True)