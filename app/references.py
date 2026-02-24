import pandas as pd
from pathlib import Path
import json
from app.config import JSON_PATH, EXCEL_PATH

# _code_tables = None

def build_code_tables():
    """Загружает все справочники из Excel и возвращает словарь DataFrame'ов."""
    
    sheets = {
        "Источник сообщения о пожаре": "source_msg",
        "Муниципальное образование": "municipal",
        "Вид населенного пункта": "type_city",
        "Вид объекта пожара": "fire_obj",
        "Принадлежность земель": "land_category",
        "Форма собственности": "form_ownership",
        "Наименование причины": "reason",
        "Условия, способствовавшие развитию пожара": "contributing_factors",
        "Подразделения гарнизона": "division",
        "Участники тушения пожара": "worker",
        "Вид техники": "technic",
        "Вид пожарного ствола": "barrel",
        "Вид источника ППВ": "water_supply_type",
        "Способ использования": "water_supply_using",
        "Вид инструмента и оборудования": "gasi",
        "Ранг пожара": "range_fire",
        "РТП": "rtp",
        "Должности РТП": "rtp_officer_categories",
    }
    tables = {}
    with open(JSON_PATH) as f:
        reference = json.load(f)
    for sheet_name, key in sheets.items():
        tables[key] = pd.DataFrame(reference[key])
    return tables

_code_tables = build_code_tables()
# print(_code_tables.keys())


def get_code(table_key, name, code_column="code"):
    df = _code_tables[table_key]
    row = df[df["name"] == name]
    if row.empty:
        return ""
    return str(row.iloc[0][code_column])

def get_type(table_key, code):
    df = _code_tables[table_key]
    row = df[df["code"] == code]
    if row.empty:
        return ""
    return str(row.iloc[0]['type'])


def get_name(table_key, code, name_column="name"):
    df = _code_tables[table_key]
    row = df[df["code"].astype(str) == str(code)]
    if row.empty:
        return ""
    return row.iloc[0][name_column]