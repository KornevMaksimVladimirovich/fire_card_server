from pydantic import BaseModel, Field
from typing import List, Optional, Union
from datetime import date, time

class FirefighterSubstanses(BaseModel):
    water: Optional[float] = None
    foam: Optional[float] = None
    dust: Optional[float] = None

class ProcessingFF(BaseModel):
    area_division: str
    first_division: str
    first_divisionGFD: str
    detection_date: Optional[date] = None
    detection_time: Optional[time] = None
    msg_date: Optional[date] = None
    msg_time: Optional[time] = None
    start_date: Optional[date] = None
    start_time: Optional[time] = None
    coming_date: Optional[date] = None
    coming_time: Optional[time] = None
    first_fire_barrel_date: Optional[date] = None
    first_fire_barrel_time: Optional[time] = None
    localization_date: Optional[date] = None
    localization_time: Optional[time] = None
    licvidation_date: Optional[date] = None
    licvidation_time: Optional[time] = None
    full_licvidation_date: Optional[date] = None
    full_licvidation_time: Optional[time] = None
    return_to_fire_station_date: Optional[date] = None
    return_to_fire_station_time: Optional[time] = None
    create_staff_date: Optional[date] = None
    create_staff_time: Optional[time] = None
    area_fire_coming: Optional[float] = None
    area_fire_localization: Optional[float] = None
    distance_from_FD: Optional[float] = None
    distance_from_water_supply: Optional[float] = None
    range_fire: str
    range_fire_default: str
    planned_tech: int = None
    planned_personnel: int = None
    firefighter_substanses: FirefighterSubstanses
    foam_low: bool = False
    foam_medium: bool = False
    foam_high: bool = False
    water_compact: bool = False
    water_sprayed: bool = False
    contributing_factors: Optional[str] = None

class ObjFire(BaseModel):
    number_card: Optional[int] = None
    source_msg_about_fire: str
    note: Optional[str] = None
    municipal_obj: str
    type_city: str
    adress: str
    fire_obj: Optional[str] = None
    info: Optional[str] = None
    is_card: bool = False
    # is_plan: bool = False
    is_reglament: bool = False
    land_category: str
    owner: Optional[str] = None
    form_of_ownership: str
    reason: str
    intoxication: bool = False

class RtpItem(BaseModel):
    name: str
    time_start: Optional[time] = None

class WorkerItem(BaseModel):
    worker: str
    count_firefighting: int

class TechnicItem(BaseModel):
    type_technic: str
    count_technic: int
    usage_technic: int

class BarrelItem(BaseModel):
    firefighting_barrel: str
    count_firefighting_barrel: int

class Participant(BaseModel):
    division: str
    # count_firefighting: int
    worker: List[WorkerItem] = []
    list_technic: List[TechnicItem] = []
    list_ff_barrel: List[BarrelItem] = []
    number_GDZS_branches: int = 0
    time_work_GDZS_branches: int = 0

class Services(BaseModel):
    police_time: Optional[time] = None
    ambulace_time: Optional[time] = None
    energy_services_time: Optional[time] = None
    gas_service_time: Optional[time] = None
    spt_time: Optional[time] = None
    rescue_time: Optional[time] = None
    fsb_time: Optional[time] = None
    rus_gvardia_time: Optional[time] = None
    oper_time: Optional[time] = None
    forest_firefighter_count: Optional[int] = None
    forest_firefighter_technic_count: Optional[int] = None
    municipal_firefighter_count: Optional[int] = None
    municipal_firefighter_technic_count: Optional[int] = None

class ResultFire(BaseModel):
    sum_damage: Optional[float] = None
    destroyed_note: Optional[str] = None
    destroyed_area: Optional[float] = None
    damage_note: Optional[str] = None
    damage_area: Optional[float] = None
    building_destroy: Optional[int] = None
    technics_destroy: Optional[int] = None
    cattle_dead: Optional[int] = None
    small_cattle_dead: Optional[int] = None
    dead_all: Optional[int] = None
    dead_children: Optional[int] = None
    dead_ff: Optional[int] = None
    dead_time: Optional[time] = None
    dead_note: Optional[str] = None
    wound_all: Optional[int] = None
    wound_children: Optional[int] = None
    wound_ff: Optional[int] = None
    wound_note: Optional[str] = None

class Saved(BaseModel):
    sum_saved: Optional[float] = None
    evacuated_all: Optional[int] = None
    evacuated_children: Optional[int] = None
    evacuated_technic: Optional[int] = None
    people_all: Optional[int] = None
    children_all: Optional[int] = None
    using_gasi_using_spare_set_all: Optional[int] = None
    using_gasi_using_spare_set_children: Optional[int] = None
    using_gasi_using_ladder_all: Optional[int] = None
    using_gasi_using_ladder_children: Optional[int] = None
    using_gasi_escort_all: Optional[int] = None
    using_gasi_escort_children: Optional[int] = None
    using_ladder_all: Optional[int] = None
    using_ladder_children: Optional[int] = None
    using_escort_all: Optional[int] = None
    using_escort_children: Optional[int] = None
    evacuated_usage_technic: Optional[int] = None

class WaterSupplyItem(BaseModel):
    type_water_supply: str
    using_water_supply: str

class GasiItem(BaseModel):
    type_gasi: str
    count_gasi: int

class CardFireModel(BaseModel):
    obj_fire: ObjFire
    processing_FF: ProcessingFF
    list_rtp: List[RtpItem] = []
    participants: List[Participant] = []
    services: Services
    result_fire: ResultFire
    saved: Saved
    list_water_supply: List[WaterSupplyItem] = []
    list_gasi: List[GasiItem] = []

