from fastapi import Body, HTTPException, status
from app.models import CardFireModel


def validate_card_dates(card: CardFireModel = Body(...)) -> CardFireModel:
    """Проверяет, что все поля даты/времени в ProcessingFF заполнены."""
    proc = card.processing_FF

    # Словарь: английское имя поля -> русское описание
    required_fields = {
        "detection_date": "дата обнаружения",
        "detection_time": "время обнаружения",
        "msg_date": "дата сообщения",
        "msg_time": "время сообщения",
        "start_date": "дата начала",
        "start_time": "время начала",
        "coming_date": "дата прибытия",
        "coming_time": "время прибытия",
        "first_fire_barrel_date": "дата подачи первого ствола",
        "first_fire_barrel_time": "время подачи первого ствола",
        "localization_date": "дата локализации",
        "localization_time": "время локализации",
        "licvidation_date": "дата ликвидации",
        "licvidation_time": "время ликвидации",
        "full_licvidation_date": "дата полной ликвидации",
        "full_licvidation_time": "время полной ликвидации",
        "return_to_fire_station_date": "дата возвращения в часть",
        "return_to_fire_station_time": "время возвращения в часть",
        # "create_staff_date": "дата создания штаба",
        # "create_staff_time": "время создания штаба",
    }

    missing = []
    for field, ru_name in required_fields.items():
        if getattr(proc, field) is None:
            missing.append(ru_name)

    if missing:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Отсутствуют обязательные поля: {', '.join(missing)}"
        )

    return card

# def validate_card_dates(card: CardFireModel = Body(...)) -> CardFireModel:
#     """
#     Зависимость FastAPI для валидации дат и времени в CardFireModel.
#     """
#     check_datetime_fields(card)
#     return card