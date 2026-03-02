import pandas as pd
from datetime import date, time, datetime
from app.references import get_name, build_code_tables, get_code, get_type

import openpyxl
# from service import build_card_fire
from time import sleep
from io import BytesIO
# from card_fire import get_code
from collections import defaultdict

from docxtpl import DocxTemplate
import jinja2
import os
import locale

from app.crud import get_list_rtp
from datetime import datetime, date, time
from app.models.card import CardFireModel


locale.setlocale(locale.LC_TIME, 'ru_RU.UTF-8') 


def extract_data(card_fire):
    # TODO пересекается с create_context,
    # TODO обдумать как оптимизировать
    dict_rtp = {rtp['id']: rtp for rtp in get_list_rtp()}
    participants = defaultdict(lambda: defaultdict( lambda: defaultdict(int) ) )
    barrels = defaultdict(int)
    division = defaultdict( lambda: defaultdict( lambda: defaultdict(int) ) )
    for participant in card_fire.participants:
        # print(f'{participant.division=}')
        code_division = int(get_type('division', participant.division))
        for worker in participant.worker:
            code_worker = worker.worker
            # get_code('worker', worker.worker)
            division[code_division]['worker'][code_worker] += worker.count_firefighting
            participants[participant.division]['worker'][ 'all'] += worker.count_firefighting

        for barrel in participant.list_ff_barrel:
            code_barrel = barrel.firefighting_barrel
            get_code('barrel', barrel.firefighting_barrel)
            division[code_division]['barrel'][code_barrel] += barrel.count_firefighting_barrel
            short_title_barrel = get_code('barrel', barrel.firefighting_barrel, 'shortName') or barrel.firefighting_barrel
            barrels[short_title_barrel] += barrel.count_firefighting_barrel

        for technic in participant.list_technic:
            code_technic =  technic.type_technic
            # get_code('technic', technic.type_technic)
            division[code_division]['technic'][code_technic] += technic.count_technic
            division[code_division]['usage_technic'][code_technic] += technic.usage_technic
            short_title = get_code('technic', technic.type_technic, 'shortName') or technic.type_technic
            participants[participant.division]['technic'][short_title] += technic.usage_technic
            
        
        division[code_division]['gdzs']['number'] += participant.number_GDZS_branches
        division[code_division]['gdzs']['time'] += participant.time_work_GDZS_branches

    firefightiter_count = 0
    participants_for_note = ''
    for code_division, value in participants.items():
        participants_for_note += get_name('division', code_division) + ' ('
        for title_technic, count_technic in value['technic'].items():
            participants_for_note += f' {count_technic} {get_name("technic", title_technic)},'
            # str(count_technic) + title_technic + ', '
        participants_for_note += str(value['worker']['all']) + 'л/с) '
        firefightiter_count += value['worker']['all'] 

    barrels_for_note = ''
    for code_barrel, count_barrel in barrels.items():
        title_barrel = get_name('barrel', code_barrel)
        end_word = '' if count_barrel == 1 else 'a' if count_barrel < 5 else 'ов'
        barrels_for_note += f' {count_barrel}  ствол{end_word} {title_barrel},'

    rtp_for_note = ''
    for number_rtp, rtp_id in enumerate(card_fire.list_rtp, 1):
        # print(rtp_id)
        rtp = dict_rtp[int(rtp_id.name)]
        rtp_for_note += f'РТП{number_rtp} {rtp["post"] or ""} {rtp["rank"] or ""} {rtp["name"] or ""} '
    
    water_supply_for_note = ''
    for  water_supply in card_fire.list_water_supply:
        water_supply_for_note += f'{get_name("water_supply_type", water_supply.type_water_supply)} {get_name("water_supply_using", water_supply.using_water_supply) or ""} '



    fire_extinguishing_agents = ''
    if count_water := card_fire.processing_FF.firefighter_substanses.water:
        fire_extinguishing_agents += f'вода {count_water} куб.м.; '
    if count_foam := card_fire.processing_FF.firefighter_substanses.foam:
        fire_extinguishing_agents += f'пенообразователь {count_foam} литров; '
    if count_dust := card_fire.processing_FF.firefighter_substanses.dust:
        fire_extinguishing_agents += f'порошок {count_dust} килограмм;'

    note = f"""\
    Ликвидировано: {barrels_for_note};
    Противопожарное водоснабжение: {water_supply_for_note};
    РТП: {rtp_for_note};
    Силы и средства: 
    {participants_for_note};
    """

    # TODO 
    number_unit = sum( sum(participant['technic'].values()) for participant in participants.values() )
    # st.write([participant['technic']s() for participant in participantss()])
    # name_rtp = card_fire.list_rtp[0].name
    # st.write(name_rtp)
    number_unit_gdzs = sum( cur_div['gdzs']['number'] for cur_div in division.values() if cur_div['gdzs']['number'] )


    type_and_count_ff_technic_dict = defaultdict(int)
    for cur_division, cur_participant in participants.items():
        # print(cur_participant['technic'])
        for short_title_technic, count_technic in cur_participant['technic'].items():
            # print(cur_division, short_title_technic, count_technic)
            type_and_count_ff_technic_dict[(cur_division, short_title_technic)] += int(count_technic)
    #     type_and_count_ff_technic[(cur_division)]
    # type_and_count_ff_technic = participants[participant.division]['technic'][short_title]

    type_and_count_ff_technic = [
        (cur_division, short_title_technic, count_technic)
            for ((cur_division, short_title_technic), count_technic)
                in type_and_count_ff_technic_dict.items() 
    ]
    # st.write(type_and_count_ff_technic)
    return division, note


def create_context(card_fire):
    # TODO пересекается с extract_data, 
    # TODO обдумать как оптимизировать
    dict_rtp = {rtp['id']: rtp for rtp in get_list_rtp()}
    participants = defaultdict(lambda: defaultdict( lambda: defaultdict(int) ) )
    barrels = defaultdict(int)
    division = defaultdict( lambda: defaultdict( lambda: defaultdict(int) ) )
    for participant in card_fire.participants:
        # print(f'{participant.division=}')
        code_division = int(get_type('division', participant.division))
        for worker in participant.worker:
            code_worker = worker.worker
            # get_code('worker', worker.worker)
            division[code_division]['worker'][code_worker] += worker.count_firefighting
            participants[participant.division]['worker'][ 'all'] += worker.count_firefighting

        for barrel in participant.list_ff_barrel:
            code_barrel = barrel.firefighting_barrel
            get_code('barrel', barrel.firefighting_barrel)
            division[code_division]['barrel'][code_barrel] += barrel.count_firefighting_barrel
            short_title_barrel = get_code('barrel', barrel.firefighting_barrel, 'shortName') or barrel.firefighting_barrel
            barrels[short_title_barrel] += barrel.count_firefighting_barrel

        for technic in participant.list_technic:
            code_technic =  technic.type_technic
            # get_code('technic', technic.type_technic)
            division[code_division]['technic'][code_technic] += technic.count_technic
            division[code_division]['usage_technic'][code_technic] += technic.usage_technic
            short_title = get_code('technic', technic.type_technic, 'shortName') or technic.type_technic
            participants[participant.division]['technic'][short_title] += technic.usage_technic
            
        
        division[code_division]['gdzs']['number'] += participant.number_GDZS_branches
        division[code_division]['gdzs']['time'] += participant.time_work_GDZS_branches

    firefightiter_count = 0
    participants_for_note = ''
    for code_division, value in participants.items():
        participants_for_note += get_name('division', code_division) + ' ('
        for title_technic, count_technic in value['technic'].items():
            participants_for_note += f' {count_technic} {get_name("technic", title_technic)},'
            # str(count_technic) + title_technic + ', '
        participants_for_note += str(value['worker']['all']) + 'л/с) '
        firefightiter_count += value['worker']['all'] 

    barrels_for_note = ''
    for code_barrel, count_barrel in barrels.items():
        title_barrel = get_name('barrel', code_barrel)
        end_word = '' if count_barrel == 1 else 'a' if count_barrel < 5 else 'ов'
        barrels_for_note += f' {count_barrel}  ствол{end_word} {title_barrel},'

    rtp_for_note = ''
    for number_rtp, rtp_id in enumerate(card_fire.list_rtp, 1):
        # print(rtp_id)
        rtp = dict_rtp[int(rtp_id.name)]
        rtp_for_note += f'РТП{number_rtp} {rtp["post"] or ""} {rtp["rank"] or ""} {rtp["name"] or ""} '
    
    water_supply_for_note = ''
    for  water_supply in card_fire.list_water_supply:
        water_supply_for_note += f'{get_name("water_supply_type", water_supply.type_water_supply)} {get_name("water_supply_using", water_supply.using_water_supply) or ""} '

    fire_extinguishing_agents = ''
    if count_water := card_fire.processing_FF.firefighter_substanses.water:
        fire_extinguishing_agents += f'вода {count_water} куб.м.; '
    if count_foam := card_fire.processing_FF.firefighter_substanses.foam:
        fire_extinguishing_agents += f'пенообразователь {count_foam} литров; '
    if count_dust := card_fire.processing_FF.firefighter_substanses.dust:
        fire_extinguishing_agents += f'порошок {count_dust} килограмм;'

    note = f"""\
    Ликвидировано: {barrels_for_note};
    Противопожарное водоснабжение: {water_supply_for_note};
    РТП: {rtp_for_note};
    Силы и средства: 
    {participants_for_note};
    """
    
    # TODO 
    number_unit = sum( sum(participant['technic'].values()) for participant in participants.values() )
    # st.write([participant['technic']s() for participant in participantss()])
    # name_rtp = card_fire.list_rtp[0].name
    # st.write(name_rtp)
    number_unit_gdzs = sum( cur_div['gdzs']['number'] for cur_div in division.values() if cur_div['gdzs']['number'] )

    
    type_and_count_ff_technic_dict = defaultdict(int)
    for cur_division, cur_participant in participants.items():
        # print(cur_participant['technic'])
        for short_title_technic, count_technic in cur_participant['technic'].items():
            # print(cur_division, short_title_technic, count_technic)
            type_and_count_ff_technic_dict[(cur_division, short_title_technic)] += int(count_technic)
    #     type_and_count_ff_technic[(cur_division)]
    # type_and_count_ff_technic = participants[participant.division]['technic'][short_title]

    type_and_count_ff_technic = [
        (cur_division, short_title_technic, count_technic)
            for ((cur_division, short_title_technic), count_technic)
                in type_and_count_ff_technic_dict.items() 
    ]
    return (
        number_unit,
        note,
        participants_for_note,
        barrels_for_note, 
        fire_extinguishing_agents, 
        number_unit_gdzs, 
        type_and_count_ff_technic, 
        firefightiter_count
    )



def create_excel_card_fire(card_fire: CardFireModel, division, note, path_to_template):
    # TODO добавть кратность пены, струи воды, уточнить note
    # TODO обдумать как оптимизировать
    dict_rtp = {rtp['id']: rtp for rtp in get_list_rtp()}
    wb = openpyxl.open(path_to_template, data_only=True)
    # print(division, note,)
    sheet = wb.active
    # КАРТОЧКА ПО ПОЖАРУ
    sheet['G2'] = card_fire.obj_fire.number_card
    # Источник сообщения о пожаре
    sheet['E3'] = get_name('source_msg', card_fire.obj_fire.source_msg_about_fire)
    # Примечание
    sheet['K3'] = card_fire.obj_fire.note
    # Код МО по администр. признаку:
    # Муниципальное образование
    sheet['E4'] = card_fire.obj_fire.municipal_obj
    sheet['F4'] = get_name('municipal', card_fire.obj_fire.municipal_obj)
    # Адрес
    sheet['C5'] = card_fire.obj_fire.adress
    # Вид населенного пункта:
    # print('Вид населенного пункта:', get_name('type_city', card_fire.obj_fire.type_city),  card_fire.obj_fire.type_city)
    sheet['D6'] = card_fire.obj_fire.type_city
    sheet['E6'] = get_name('type_city', card_fire.obj_fire.type_city)
    # Объект пожара:
    sheet['D7'] = card_fire.obj_fire.fire_obj
    # get_code('fire_obj', card_fire.obj_fire.fire_obj)
    # if card_fire.obj_fire.is_card:
    #     sheet['F7'] = 'ПТП-есть'
    if card_fire.obj_fire.is_card:
        sheet['F7'] = 'ИК-есть'
        if not card_fire.obj_fire.is_reglament:
            sheet['G7'] = 'Не регламентируется'
    if card_fire.obj_fire.is_reglament:
        sheet['G7'] = 'Регламентируется'
    sheet['E8'] = card_fire.obj_fire.info
    # Категория земель
    sheet['D10'] = get_code('land_category', card_fire.obj_fire.land_category)
    # Владелец:
    sheet['C11'] = card_fire.obj_fire.owner
    # Форма собственности
    sheet['E12'] = get_name('form_ownership', card_fire.obj_fire.form_of_ownership)
    sheet['D12'] = card_fire.obj_fire.form_of_ownership
    # Причина:
    sheet['D13'] = get_name('reason', card_fire.obj_fire.reason)
    sheet['C13'] = card_fire.obj_fire.reason
    # Опьянение:
    if card_fire.obj_fire.intoxication:
        sheet['C14'] = 'есть'
    # Код района выезда подразделения:
    sheet['F15'] = get_name('division', card_fire.processing_FF.area_division)
    sheet['E15'] = card_fire.processing_FF.area_division
    # Код 1-го прибывшего подразделения:
    sheet['F16'] = get_name('division', card_fire.processing_FF.first_division)
    sheet['E16'] = card_fire.processing_FF.first_division
    # Прибытие подразделения ГПС:
    sheet['F17'] = get_name('division', card_fire.processing_FF.first_divisionGFD)
    sheet['E17'] = card_fire.processing_FF.first_divisionGFD
    # Использование АСИ:
    row = sheet[18]
    # st.write(row)
    # row[3].value = 17
    for cell_gasi, cell_count, gasi in zip(row[3:11:2], row[4:12:2], card_fire.list_gasi):
        cell_gasi.value = gasi.type_gasi
        cell_count.value = gasi.count_gasi
    # Дата возникновения пожара:
    sheet['E20'] = card_fire.processing_FF.detection_date
    # Время обнаружения:
    sheet['I19'] = card_fire.processing_FF.detection_time
    sheet['I20'] = card_fire.processing_FF.msg_time
    sheet['I21'] = card_fire.processing_FF.start_time
    # Дата прибытия 1-го подразделения:
    sheet['E22'] = card_fire.processing_FF.coming_date
    sheet['I22'] = card_fire.processing_FF.coming_time
    # Дата подачи 1-го ствола:
    sheet['E23'] = card_fire.processing_FF.first_fire_barrel_date
    sheet['I23'] = card_fire.processing_FF.first_fire_barrel_time
    # локализации
    sheet['E24'] = card_fire.processing_FF.localization_date
    sheet['I24'] = card_fire.processing_FF.localization_time
    # ликвид. открытого горения:
    sheet['E25'] = card_fire.processing_FF.licvidation_date
    sheet['I25'] = card_fire.processing_FF.licvidation_time
    # ликвид. последствий пожара
    sheet['E26'] = card_fire.processing_FF.full_licvidation_date
    sheet['I26'] = card_fire.processing_FF.full_licvidation_time
    # создания ОШ:
    if card_fire.processing_FF.create_staff_date and card_fire.processing_FF.create_staff_time:
        sheet['E27'] = card_fire.processing_FF.create_staff_date
        sheet['I27'] = card_fire.processing_FF.create_staff_time
    # Площадь при прибытии
    sheet['L22'] = card_fire.processing_FF.area_fire_coming 
     # Площадь при локализации
    sheet['L24'] = card_fire.processing_FF.area_fire_localization 
    # Время прибытия служб
    if card_fire.services.police_time:
        sheet['D30'] = card_fire.services.police_time
    if card_fire.services.ambulace_time:
        sheet['D31'] = card_fire.services.ambulace_time
    if card_fire.services.energy_services_time:
        sheet['J30'] = card_fire.services.energy_services_time
    if card_fire.services.gas_service_time:
        sheet['D32'] = card_fire.services.gas_service_time
    if card_fire.services.spt_time:
        sheet['J32'] = card_fire.services.spt_time
    if card_fire.services.rescue_time:
        sheet['J31'] = card_fire.services.rescue_time
    if card_fire.services.fsb_time:
        sheet['G30'] = card_fire.services.fsb_time
    if card_fire.services.rus_gvardia_time:
        sheet['G31'] = card_fire.services.rus_gvardia_time
    if card_fire.services.oper_time:
        sheet['G32'] = card_fire.services.oper_time
    
    # Лесопожарные фор-я: 
    sheet['E34'] = card_fire.services.forest_firefighter_count or ''
    sheet['G34'] = card_fire.services.forest_firefighter_technic_count or ''
    # Услов, способ.развитию пожара:
    sheet['E42'] = card_fire.processing_FF.contributing_factors
    print('contributing_factors',get_name('contributing_factors', card_fire.processing_FF.contributing_factors))
    sheet['F42'] = get_name('contributing_factors', card_fire.processing_FF.contributing_factors)
    # ОМСУ
    sheet['J34'] = card_fire.services.municipal_firefighter_count or ''
    sheet['L34'] = card_fire.services.municipal_firefighter_technic_count or ''
    # Погибли
    sheet['B37'] = card_fire.result_fire.dead_all or ''
    sheet['C37'] = card_fire.result_fire.dead_children or ''
    sheet['D37'] = card_fire.result_fire.dead_ff or ''
    sheet['E35'] = card_fire.result_fire.dead_note or ''
    sheet['F38'] = card_fire.result_fire.dead_time or ''
    # Травмы
    sheet['B41'] = card_fire.result_fire.wound_all or ''
    sheet['C41'] = card_fire.result_fire.wound_children or ''
    sheet['D41'] = card_fire.result_fire.wound_ff or ''
    sheet['E39'] = card_fire.result_fire.wound_note or ''
    # Ущерб (руб.)
    sheet['S4'] = card_fire.result_fire.sum_damage or ''
    sheet['N5'] = card_fire.result_fire.destroyed_note or ''
    sheet['AA6'] = card_fire.result_fire.destroyed_area or ''
    sheet['N8'] = card_fire.result_fire.damage_note or ''
    sheet['AA9'] = card_fire.result_fire.damage_area or ''

    sheet['R10'] = card_fire.result_fire.building_destroy or ''
    sheet['R11'] = card_fire.result_fire.technics_destroy or ''
    sheet['W10'] = card_fire.result_fire.cattle_dead or ''
    sheet['W11'] = card_fire.result_fire.small_cattle_dead or ''
    # Спасено
    sheet['Q12'] = card_fire.saved.sum_saved or ''
    sheet['P13'] = card_fire.saved.people_all or ''
    sheet['S13'] = card_fire.saved.people_all or ''
    sheet['R16'] = card_fire.saved.using_gasi_using_spare_set_all or ''
    sheet['S16'] = card_fire.saved.using_gasi_using_spare_set_children or ''
    sheet['R17'] = card_fire.saved.using_gasi_using_ladder_all or ''
    sheet['S17'] = card_fire.saved.using_gasi_using_ladder_children or ''
    sheet['Y17'] = card_fire.saved.using_ladder_all or ''
    sheet['Z17'] = card_fire.saved.using_ladder_children or ''
    sheet['R18'] = card_fire.saved.using_gasi_escort_all or ''
    sheet['S18'] = card_fire.saved.using_escort_children or ''
    sheet['Y18'] = card_fire.saved.using_escort_all or ''
    sheet['Z18'] = card_fire.saved.using_escort_children or ''
    sheet['Q19'] = card_fire.saved.evacuated_usage_technic or ''
    # Эвакуировано
    sheet['Q20'] = card_fire.saved.evacuated_all or ''
    sheet['T20'] = card_fire.saved.evacuated_children or ''
    sheet['W20'] = card_fire.saved.evacuated_usage_technic or ''
     # Вид ИПП:
    row  = sheet[31]
    print('list_water_supply', card_fire.list_water_supply)
    for water_supply, cell_type_water_supply, cell_using_water_supply in zip(card_fire.list_water_supply,row[14:19], row[22:27]):
        cell_type_water_supply.value = water_supply.type_water_supply
        # get_code('water_supply_type', water_supply.type_water_supply)
        cell_using_water_supply.value = water_supply.using_water_supply
        # get_code('water_supply_using', water_supply.using_water_supply)

    # Руководитель тушения пожара/Время принятия РТП на себя:
    row_rtp = sheet[34][13:14] + sheet[34][14:26:2] #+ sheet[34][12:18:2]
    row_time = sheet[35][13:14] + sheet[35][14:26:2] #+ sheet[35][12:18:2]
    for rtp, cell_rtp, cell_time in zip (card_fire.list_rtp, row_rtp, row_time):
        cell_rtp.value = dict_rtp[int(rtp.name)]['rtp_officer_category']
        cell_time.value = rtp.time_start 

    # Расстояние до ПЧ
    sheet['U32'] = card_fire.processing_FF.distance_from_FD or ''
    # Расстояние до водоисточника (км):
    sheet['Q32'] = card_fire.processing_FF.distance_from_water_supply or ''

    sheet['O38'] = card_fire.processing_FF.range_fire
    sheet['U38'] = card_fire.processing_FF.range_fire_default
    sheet['X38'] =  card_fire.processing_FF.planned_personnel
    sheet['AA38'] = card_fire.processing_FF.planned_tech
    # Огнетушащие вещеста
    sheet['O37'] = card_fire.processing_FF.firefighter_substanses.water or ''
    sheet['S37'] = card_fire.processing_FF.firefighter_substanses.foam or ''
    sheet['V37'] = card_fire.processing_FF.firefighter_substanses.dust or ''

    
    if fps := division[1]:
        fill_participant(fps, sheet, 14, 7)
    if ogu := division[2]:
        fill_participant(ogu, sheet, 21, 2)
    if vpo := division[3]:
        fill_participant(vpo, sheet, 23, 2)
    if dpo := division[4]:
        fill_participant(dpo, sheet, 25, 1)
    if chpo := division[5]:
        fill_participant(chpo, sheet, 26, 1)


    sheet['O39'] = note

    storage_bytes =BytesIO()
    wb.save(storage_bytes)
    storage_bytes.seek(0)
    return storage_bytes.read()



def fill_participant(participant, sheet, begin_cell, len_interval):
    # print(participant)
    row_firefighting = sheet[22][begin_cell:begin_cell+len_interval]
    row_count_firefighting = sheet[23][begin_cell:begin_cell+len_interval]
    for (firefighting, count_firefighting), firefighting_cell, count_firefighting_cell in zip (
        participant['worker'].items(), row_firefighting, row_count_firefighting
    ):
        firefighting_cell.value = firefighting
        count_firefighting_cell.value = count_firefighting
    
    row_technic = sheet[24][begin_cell:begin_cell+len_interval]
    row_count_technic = sheet[25][begin_cell:begin_cell+len_interval]
    row_count_usage_technic = sheet[26][begin_cell:begin_cell+len_interval]
    
    list_technic = [(technic, count_technic, participant['usage_technic'][technic]) for  technic, count_technic in participant['technic'].items()]
    
    for (technic, count_technic, count_usage_technic), cell_technic, cell_count_technic, cell_count_usage_technic  in zip (
        list_technic, row_technic, row_count_technic, row_count_usage_technic
    ):
        cell_technic.value = technic
        cell_count_technic.value = count_technic
        cell_count_usage_technic.value  = count_usage_technic

    row_barrel = sheet[27][begin_cell:begin_cell+len_interval]
    row_count_barrel = sheet[28][begin_cell:begin_cell+len_interval]
    for (barrel, count_barrel), barrel_cell, count_barrel_cell in zip (
        participant['barrel'].items(), row_barrel, row_count_barrel
    ):
        barrel_cell.value, count_barrel_cell.value = barrel, count_barrel
    
    row_gdzs = sheet[29]
    row_time_gdzs = sheet[30]
    if participant['gdzs']['number']:
        row_gdzs[begin_cell].value = participant['gdzs']['number']
    if participant['gdzs']['time']:    
        row_time_gdzs[begin_cell].value = participant['gdzs']['time']



def veiw_none(value):
    if value is None:
        return 0
    return value

jinja_env = jinja2.Environment()
jinja_env.filters['veiw_none'] = veiw_none


def create_reports(card_fire: CardFireModel, author, path_to_template):
    print(author['name'], author['rank'], author['post'])
    (
        number_unit,
        note,
        participants_for_note,
        barrels_for_note, 
        fire_extinguishing_agents, 
        number_unit_gdzs, 
        type_and_count_ff_technic, 
        firefightiter_count) = create_context(card_fire)
    card_fire.obj_fire.source_msg_about_fire = get_name("source_msg", card_fire.obj_fire.source_msg_about_fire)
    card_fire.obj_fire.municipal_obj = get_name("municipal", card_fire.obj_fire.municipal_obj)
    card_fire.obj_fire.type_city = get_name("type_city", card_fire.obj_fire.type_city)
    card_fire.obj_fire.fire_obj = get_name("fire_obj", card_fire.obj_fire.fire_obj)
    card_fire.obj_fire.land_category = get_name("land_category", card_fire.obj_fire.land_category)
    card_fire.obj_fire.form_of_ownership = get_name("form_ownership", card_fire.obj_fire.form_of_ownership)
    card_fire.obj_fire.reason = get_name("reason", card_fire.obj_fire.reason)
    card_fire.processing_FF.area_division = get_name("division", card_fire.processing_FF.area_division)
    card_fire.processing_FF.first_division = get_name("division", card_fire.processing_FF.first_division)
    card_fire.processing_FF.first_divisionGFD = get_name("division", card_fire.processing_FF.first_divisionGFD)
    card_fire.processing_FF.range_fire = get_name("range_fire", card_fire.processing_FF.range_fire)
    card_fire.processing_FF.range_fire_default = get_name("range_fire", card_fire.processing_FF.range_fire_default)
    card_fire.processing_FF.contributing_factors = get_name("contributing_factors", card_fire.processing_FF.contributing_factors)
    # for i, water_supply in enumerate(card_fire.list_water_supply):
    #     card_fire.list_water_supply[i].type_water_supply = get_name("water_supply_type", water_supply.type_water_supply)
    #     card_fire.list_water_supply[i].using_water_supply = get_name("water_supply_using", water_supply.using_water_supply)
    # print(card_fire.list_water_supply)
    # print(f'{number_unit=}')
    # "water_supply_type",
    #     "Способ использования": "water_supply_using"
    # Создаю список участвующих РТП с должностью званием фамилией
    dict_rtp = {rtp['id']: rtp for rtp in get_list_rtp()}
    list_using_rtp = []
    for rtp_id in card_fire.list_rtp:
        # print(rtp_id)
        rtp = dict_rtp[int(rtp_id.name)]
        list_using_rtp.append(rtp)
        # rtp_for_note += f'РТП{number_rtp} {rtp["post"] or ""} {rtp["rank"] or ""} {rtp["name"] or ""} '
        # dict_rtp[int(rtp_id.name)]
        # list_rtp

    context = {
        'card_fire': card_fire,
        'number_unit': number_unit,
        'name_rtp': author['name'],
        'title': author['rank'] or '',
        'post': author['post'] or '',
        'note': note,
        'empty_string': '',
        'participants': participants_for_note,
        'barrels' : barrels_for_note,
        'fire_extinguishing_agents': fire_extinguishing_agents,
        'number_unit_gdzs': number_unit_gdzs,
        'type_and_count_ff_technic': type_and_count_ff_technic,
        'firefightiter_count' : firefightiter_count,
        'list_using_rtp': list_using_rtp,
    }
    doc = DocxTemplate(path_to_template)
    doc.render(context, jinja_env, autoescape=True)
    storage_bytes = BytesIO()
    doc.save( storage_bytes )
    storage_bytes.seek(0)
    return storage_bytes.read()
    # for title_template in os.listdir(DIR_TEMPLATE):
    #     if not title_template.endswith('.docx'): 
    #         continue
        