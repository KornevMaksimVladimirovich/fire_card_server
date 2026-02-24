// js/script.js

// Базовый URL API (можно заменить на актуальный)
const API_BASE = 'http://85.116.124.27:6141/api'
// 'http://localhost:8000/api'; // если API на том же сервере, например '/api'
let CURRENT_CARD_ID = null;
// Загрузить список карточек при инициализации
// document.addEventListener('DOMContentLoaded', () => {
//     loadCardsList();
// });

// Заполнить select списком карточек
async function loadCardsList() {
    try {
        
        const response = await fetch(`${API_BASE}/cards`);
        if (!response.ok) throw new Error('Ошибка загрузки списка карточек');
        const cards = await response.json();       
        const select = document.getElementById('cardSelect');
        // Очистить текущие option (кроме первого пустого)
        select.innerHTML = '<option value="">-- Выберите --</option>';
        cards.forEach(card => {
            const option = document.createElement('option');
            option.value = card.id;            
            if (card.id == CURRENT_CARD_ID){
                option.selected = true;
            }
            // Если есть поле даты, используем его, иначе просто номер
            const adressStr = card.adress ? card.adress : '';            
            const dateStr = card.date_fire ? card.date_fire : '';
            option.textContent = `Карточка №${card.number_card} (${adressStr} ${dateStr})`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Не удалось загрузить список карточек:', error);
        alert('Ошибка загрузки списка карточек');
    }
}

// Обработчик кнопки "Загрузить"
// Сделать кнопку "Удалить"
// document.getElementById('loadCardBtn').addEventListener('click', async () => {
//     const select = document.getElementById('cardSelect');
//     CURRENT_CARD_ID = select.value;
//     if (!CURRENT_CARD_ID) {
//         alert('Выберите карточку из списка');
//         return;
//     }
//     await loadCard(CURRENT_CARD_ID);
// });


document.getElementById('cardSelect').addEventListener('change', async function() {
    const selectedValue = this.value;;
    console.log('Выбрано значение:', selectedValue);
    CURRENT_CARD_ID = selectedValue;
    if (!CURRENT_CARD_ID) {
        alert('Выберите карточку из списка');
        return;
    }
    await loadCard(CURRENT_CARD_ID);
});

// ---------- Создание новой карточки (очистка формы) ----------
function resetFormToNew() {
    CURRENT_CARD_ID = null;
    // Очистить поле номера карточки (чтобы при сохранении создавалась новая)
    document.getElementById('number_card').value = '';

    // Очистить все простые поля ввода, textarea, select (установить первый вариант)
    
    // Объект пожара
    document.getElementById('source_msg').selectedIndex = 0;
    document.getElementById('note').value = '';
    document.getElementById('municipal_obj').selectedIndex = 0;
    document.getElementById('type_city').selectedIndex = 0;
    document.getElementById('adress').value = '';
    document.getElementById('fire_obj').selectedIndex = 0;
    document.getElementById('info').value = '';
    document.getElementById('is_card').checked = false;
    // document.getElementById('is_plan').checked = false;
    document.getElementById('is_reglament').checked = false;
    document.getElementById('land_category').selectedIndex = 0;
    document.getElementById('form_of_ownership').selectedIndex = 0;
    document.getElementById('owner').value = '';
    document.getElementById('intoxication').value = 'false';
    document.getElementById('reason').selectedIndex = 0;

    // Этапы тушения
    document.getElementById('area_division').selectedIndex = 0;
    document.getElementById('first_division').selectedIndex = 0;
    document.getElementById('first_divisionGFD').selectedIndex = 0;
    document.getElementById('detection_date').value = '';
    document.getElementById('detection_time').value = '';
    document.getElementById('msg_date').value = '';
    document.getElementById('msg_time').value = '';
    document.getElementById('start_date').value = '';
    document.getElementById('start_time').value = '';
    document.getElementById('coming_date').value = '';
    document.getElementById('coming_time').value = '';
    document.getElementById('first_fire_barrel_date').value = '';
    document.getElementById('first_fire_barrel_time').value = '';
    document.getElementById('localization_date').value = '';
    document.getElementById('localization_time').value = '';
    document.getElementById('licvidation_date').value = '';
    document.getElementById('licvidation_time').value = '';
    document.getElementById('full_licvidation_date').value = '';
    document.getElementById('full_licvidation_time').value = '';
    document.getElementById('return_to_fire_station_date').value = '';
    document.getElementById('return_to_fire_station_time').value = '';
    document.getElementById('create_staff_date').value = '';
    document.getElementById('create_staff_time').value = '';
    document.getElementById('area_fire_coming').value = '';
    document.getElementById('area_fire_localization').value = '';
    document.getElementById('distance_from_FD').value = '';
    document.getElementById('distance_from_water_supply').value = '';
    document.getElementById('range_fire').selectedIndex = 0;
    document.getElementById('range_fire_default').selectedIndex = 0;

    // Огнетушащие
    document.getElementById('water_check').checked = false;
    document.getElementById('water_value').disabled = true;
    document.getElementById('water_value').value = '';
    document.getElementById('foam_check').checked = false;
    document.getElementById('foam_value').disabled = true;
    document.getElementById('foam_value').value = '';
    document.getElementById('dust_check').checked = false;
    document.getElementById('dust_value').disabled = true;
    document.getElementById('dust_value').value = '';
    document.getElementById('foam_low').checked = false;
    document.getElementById('foam_medium').checked = false;
    document.getElementById('foam_high').checked = false;
    document.getElementById('water_compact').checked = false;
    document.getElementById('water_sprayed').checked = false;
    document.getElementById('contributingFactors').selectedIndex = 0;

    // РТП
    document.getElementById('rtpContainerInParticipants').innerHTML = '';
    rtpIndex = 0;

    // Участники
    document.getElementById('participantsContainer').innerHTML = '';
    participantIndex = 0;

    // Службы
    document.getElementById('police_time').value = '';
    document.getElementById('ambulace_time').value = '';
    document.getElementById('energy_services_time').value = '';
    document.getElementById('gas_service_time').value = '';
    document.getElementById('spt_time').value = '';
    document.getElementById('rescue_time').value = '';
    document.getElementById('fsb_time').value = '';
    document.getElementById('rus_gvardia_time').value = '';
    document.getElementById('oper_time').value = '';
    document.getElementById('forest_firefighter_count').value = '';
    document.getElementById('forest_firefighter_technic_count').value = '';
    document.getElementById('municipal_firefighter_count').value = '';
    document.getElementById('municipal_firefighter_technic_count').value = '';

    // Последствия
    document.getElementById('sum_damage').value = '';
    document.getElementById('destroyed_note').value = '';
    document.getElementById('destroyed_area').value = '';
    document.getElementById('damage_note').value = '';
    document.getElementById('damage_area').value = '';
    document.getElementById('building_destroy').value = '';
    document.getElementById('technics_destroy').value = '';
    document.getElementById('cattle_dead').value = '';
    document.getElementById('small_cattle_dead').value = '';
    document.getElementById('dead_all').value = '';
    document.getElementById('dead_children').value = '';
    document.getElementById('dead_ff').value = '';
    document.getElementById('dead_time').value = '';
    document.getElementById('dead_note').value = '';
    document.getElementById('wound_all').value = '';
    document.getElementById('wound_children').value = '';
    document.getElementById('wound_ff').value = '';
    document.getElementById('wound_note').value = '';

    // Спасено
    document.getElementById('sum_saved').value = '';
    document.getElementById('evacuated_all').value = '';
    document.getElementById('evacuated_children').value = '';
    document.getElementById('evacuated_technic').value = '';
    document.getElementById('people_all').value = '';
    document.getElementById('children_all').value = '';
    document.getElementById('using_gasi_using_spare_set_all').value = '';
    document.getElementById('using_gasi_using_spare_set_children').value = '';
    document.getElementById('using_gasi_using_ladder_all').value = '';
    document.getElementById('using_gasi_using_ladder_children').value = '';
    document.getElementById('using_gasi_escort_all').value = '';
    document.getElementById('using_gasi_escort_children').value = '';
    document.getElementById('using_ladder_all').value = '';
    document.getElementById('using_ladder_children').value = '';
    document.getElementById('using_escort_all').value = '';
    document.getElementById('using_escort_children').value = '';
    document.getElementById('evacuated_usage_technic').value = '';

    // Водоисточники
    document.getElementById('waterSupplyContainer').innerHTML = '';
    waterSupplyIndex = 0;

    // ГАСИ
    document.getElementById('gasiContainer').innerHTML = '';
    gasiIndex = 0;

    // Очистить ссылки для скачивания (если есть)
    document.getElementById('downloadLinkCardFire').innerHTML = '';

    // Переключиться на первую вкладку (опционально)
    const firstTab = new bootstrap.Tab(document.getElementById('object-tab'));
    firstTab.show();
}

// Создать новую карточку
document.addEventListener('DOMContentLoaded', ()=> {
    const newBtn = document.getElementById('newCardBtn');
    if (newBtn) {
        newBtn.addEventListener('click', resetFormToNew);
    }
});



// Загрузить данные конкретной карточки и заполнить форму
async function loadCard(cardId) {
    try {
        const response = await fetch(`${API_BASE}/card/${cardId}`);
        if (!response.ok) throw new Error('Ошибка загрузки карточки');
        const cardData = await response.json();
        console.log(cardData);
        populateForm(cardData)
        // fillForm(cardData);
    } catch (error) {
        console.error('Не удалось загрузить карточку:', error);
        alert('Ошибка загрузки данных карточки');
    }
}


function getMethodSend(cardId){
    if (cardId && cardId > 0) {
        return [ `/api/card/${cardId}`,'PUT'];
    }
    return ['/api/card', 'POST']
}


// Функция сохранения карточки на сервер
async function saveToServer(data) {
    const [url, method] = getMethodSend(CURRENT_CARD_ID)
    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        console.log(CURRENT_CARD_ID);
        console.log('при сохранение', data);
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Ошибка ${response.status}: ${errorText}`);
        }

        const result = await response.json();

        if (method === 'POST' && result.id) {
            // При создании новой карточки сохраняем полученный ID в поле number_card
            CURRENT_CARD_ID = result.id;
            // document.getElementById('number_card').value = result.id;
            alert(`Карточка успешно создана! Новый ID: ${result.id}`);
        } else if (method === 'PUT') {
            alert('Карточка успешно обновлена!');
        }
    } catch (error) {
        alert('Ошибка при сохранении: ' + error.message);
        console.error(error);
    }
}


const SelectTypeDoc = {
    "card_ff": 'карточка пожара',
    "report_ff": 'рапорт о пожаре',
    "info_ff": 'информация о пожаре',
    "lesson_plan_ff": 'КБД',
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


// ---------- Генерация документа ----------
async function generateDocument(id_link, type_document) {
    // console.log('type_document', type_document);
    const idDocAuthor = document.getElementById('docAuthorSelect').value;
    if (!idDocAuthor|| idDocAuthor <= 0) {
        alert('Сначала выберите составителя документов');
        return;
    }
    const container = document.getElementById(id_link);
    // Добавляем новую ссылку в начало (или очищаем старые)
    // Можно очищать предыдущие ссылки или оставлять историю – по желанию
    // container.innerHTML = ''; // если нужно только последняя ссылка
    container.innerHTML = '';

    const card = collectData();
    // console.log(idDocAuthor);
    
    const url = `${API_BASE}/generate/docx/${encodeURIComponent(idDocAuthor)}/${encodeURIComponent(type_document)}`;
    //  console.log(card);
    
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(card)
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Ошибка ${response.status}: ${errorText}`);
        }
        
        // Получаем blob с файлом
        const blob = await response.blob();
        // Контейнер для ссылок
        
        // Создаём ссылку для скачивания
        const downloadUrl = window.URL.createObjectURL(blob);
        // if (type_document == 'card_ff'){
        const file_extension = type_document == 'card_ff' ? 'xlsx': 'docx';
        const forbiddenChars = /[<>:"/\\|?*]/g;
        const adressStr = card.obj_fire.adress ? card.obj_fire.adress.replace(forbiddenChars, '') : '';            
        const dateStr = card.processing_FF.detection_date ? card.processing_FF.detection_date : '';

        const templateName = SelectTypeDoc[type_document]; // можно изменить или добавить выбор шаблона
        const fileName = `${card.obj_fire.number_card}. ${templateName} ${adressStr} ${dateStr}.${file_extension}`;

        
        // await sleep(33);//для наглядности фронтенда
        // Создаём элемент <a> для скачивания
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = fileName;
        link.textContent = `Скачать ${fileName}`;
        link.className = 'btn btn-success btn-sm me-2';

        
        
        container.appendChild(link);
        // container.appendChild(document.createElement('br')); // для переноса
    } catch (error) {
        alert('Ошибка при формировании документа: ' + error.message);
        console.error(error);
    }
}

// Назначаем обработчик на кнопку после загрузки DOM
document.addEventListener('DOMContentLoaded', function() {
    [
        ["generateDocCardFireBtn", "downloadLinkCardFire", "card_ff"], 
        ["generateDocReportFireBtn", "downloadLinkReportFire", "report_ff"],
        ["generateDocInfoFireBtn", "downloadLinkInfoFire", "info_ff"],
        ["generateDocLessonPlanFFBtn", "downloadLessonPlanFF", "lesson_plan_ff"],
    ].forEach(([id_button, id_link, type_doc]) => {
        const btn = document.getElementById(id_button);
        if (btn) {
            btn.addEventListener('click', () => generateDocument(id_link, type_doc));
        }
    })
});

