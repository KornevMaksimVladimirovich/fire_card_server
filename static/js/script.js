// ---------- Глобальные переменные для динамических списков ----------
let participantIndex = 0;
let waterSupplyIndex = 0;
let gasiIndex = 0;
let rtpIndex = 0; // для РТП внутри participants

// ---------- Фильтры для выпадающих списков (будут загружены из localStorage) ----------
let filters = {};

// Полные копии справочников (исходные)
let fullSourceMsgOptions = [];
let fullMunicipalOptions = [];
let fullTypeCityOptions = [];
let fullFireObjOptions = [];
let fullLandCategoryOptions = [];
let fullFormOfOwnershipOptions = [];
let fullReasonOptions = [];
let fullDivisionOptions = [];
let fullWorkerOptions = [];
let fullTechnicOptions = [];
let fullBarrelOptions = [];
let fullWaterSupplyTypeOptions = [];
let fullWaterSupplyUsingOptions = [];
let fullGasiOptions = [];
let fullContributingFactors = [];
let fullRtpOfficerCategories = [];
let rangeFireOptions = [];

// Фильтрованные версии (активные)
// ... (объявления переменных для фильтрованных массивов, они будут перезаписываться)


async function loadParametersFF() {
    let saved = localStorage.getItem('parametersFF')
    // saved = null; TODO програмное обновление parametersFF
    let parametersFF = null;
    if (saved != null){
        try {
            parametersFF = JSON.parse(saved);
            return parametersFF;
        } catch (error) {
            console.error('Не удалось загрузить параметры(коды) пожара из localStorage:', error);
            // alert('Ошибка загрузки параметров(кодов) пожара');
        }
    }
    try {
        console.log('Загрузка  параметров(кодов) тушения пожра');
        const response = await fetch(`${API_BASE}/parameters`);
        if (!response.ok) throw new Error('Ошибка параметров(кодов) тушения пожра');
        parametersFF = await response.json();
        localStorage.setItem('parametersFF', JSON.stringify(parametersFF));
        return parametersFF;
    } catch (error) {
        console.error('Не удалось загрузить параметры(коды) пожара:', error);
        alert('Ошибка загрузки параметров(кодов) пожара');
    }
}

// ---------- Функция загрузки справочников из встроенного объекта ----------
async function loadReferenceData() {
    const parametersFF = await loadParametersFF()
    
    // Загружаем полные версии
    fullSourceMsgOptions = parametersFF['source_msg']
    fullMunicipalOptions = parametersFF['municipal']
    fullTypeCityOptions = parametersFF['type_city']
    fullFireObjOptions = parametersFF['fire_obj']
    fullLandCategoryOptions = parametersFF['land_category']
    fullFormOfOwnershipOptions = parametersFF['form_ownership']
    fullReasonOptions = parametersFF['reason']
    fullContributingFactors = parametersFF['contributing_factors']
    
    fullDivisionOptions = parametersFF['division']
    fullWorkerOptions = parametersFF['worker']
    fullTechnicOptions = parametersFF['technic']
    fullBarrelOptions = parametersFF['barrel']
    fullWaterSupplyTypeOptions = parametersFF['water_supply_type']
    fullWaterSupplyUsingOptions = parametersFF['water_supply_using']
    fullGasiOptions = parametersFF['gasi']
    fullRtpOfficerCategories = parametersFF['rtp_officer_categories']
    rangeFireOptions = parametersFF['range_fire']
    
    // Загружаем фильтры из localStorage или создаём новые
    loadFilters();
    // Применяем фильтры к массивам
    applyAllFilters();
    // Заполняем статические селекты
    populateAllStaticSelects();
    // Строим панель настроек (settings.js)
    buildSettingsPanel();

    // Заполняем селекты в модальном окне создания РТП
    populateRtpCategorySelect();
    populateRtpRankSelect();
}

// ---------- Работа с фильтрами ----------
function loadFilters() {
    const saved = localStorage.getItem('fireCardFilters');
    if (saved) {
        try {
            filters = JSON.parse(saved);
        } catch (e) {
            filters = {};
        }
    } else {
        filters = {};
    }
}

function saveFilters() {
    localStorage.setItem('fireCardFilters', JSON.stringify(filters));
}

function applyFilter(fieldName, fullArray) {
    const filterSet = filters[fieldName];
    if (!filterSet || !Array.isArray(filterSet) || filterSet.length === 0) {
        // Если фильтр пуст или не задан, показываем все
        return fullArray.slice();
    }
    // Оставляем только те элементы, чьи имена есть в filterSet
    return fullArray.filter(item => filterSet.includes(item.name));
}

function applyAllFilters() {
    sourceMsgOptions = applyFilter('sourceMsg', fullSourceMsgOptions);
    municipalOptions = applyFilter('municipal', fullMunicipalOptions);
    typeCityOptions = applyFilter('typeCity', fullTypeCityOptions);
    fireObjOptions = applyFilter('fireObj', fullFireObjOptions);
    landCategoryOptions = applyFilter('landCategory', fullLandCategoryOptions);
    formOfOwnershipOptions = applyFilter('formOfOwnership', fullFormOfOwnershipOptions);
    reasonOptions = applyFilter('reason', fullReasonOptions);
    divisionOptions = applyFilter('division', fullDivisionOptions);
    workerOptions = applyFilter('worker', fullWorkerOptions);
    technicOptions = applyFilter('technic', fullTechnicOptions);
    barrelOptions = applyFilter('barrel', fullBarrelOptions);
    waterSupplyTypeOptions = applyFilter('waterSupplyType', fullWaterSupplyTypeOptions);
    waterSupplyUsingOptions = applyFilter('waterSupplyUsing', fullWaterSupplyUsingOptions);
    gasiOptions = applyFilter('gasi', fullGasiOptions);
    contributingFactors = applyFilter('contributingFactors', fullContributingFactors);
    rtpOfficerCategories = applyFilter('rtpOfficerCategories', fullRtpOfficerCategories);
    // Статические списки (rangFire, sourceMsg, rtp) не фильтруются, но sourceMsg у нас в фильтрах уже есть
    // sourceMsgOptions уже обновлён выше
}

function resetFilters() {
    filters = {};
    saveFilters();
    applyAllFilters();
    // Перезаполняем все селекты (включая динамические)
    refreshAllSelects();
}

// ---------- Обновление всех селектов (после изменения фильтров) ----------
function refreshAllSelects() {
    // Статические селекты
    populateSelect('source_msg', sourceMsgOptions, null, true);
    populateSelect('municipal_obj', municipalOptions, 'Карабашский ГО', true);
    populateSelect('type_city', typeCityOptions, 'Город', true);
    // populateSelect('fire_obj', fireObjOptions, null, true);
    // Вызов функции создания многоуровневого списка
    populateGroupedSelect('fire_obj', fireObjOptions, fireObjCategories, null, true);
    populateSelect('land_category', landCategoryOptions, 'Земли населенных пунктов', true);
    populateSelect('form_of_ownership', formOfOwnershipOptions, 'Вид формы собственности не установлен', true);
    populateSelect('reason', reasonOptions, 'Неустановленные причины', true);
    populateSelect('area_division', divisionOptions, '72 ПСЧ', true);
    populateSelect('first_division', divisionOptions, '72 ПСЧ', true);
    populateSelect('first_divisionGFD', divisionOptions, '72 ПСЧ', true);
    populateSelect('range_fire', rangeFireOptions, '1', true);
    populateSelect('range_fire_default', rangeFireOptions, '1', true);
    populateSelect('contributingFactors', contributingFactors, null, true);

    // Динамические селекты внутри существующих блоков нужно обновить вручную, так как они созданы ранее.
    // Для этого можно перебрать все динамические контейнеры и перезаполнить их селекты.
    updateDynamicSelects();
}

// Обновление выпадающих списков в уже созданных динамических блоках
function updateDynamicSelects() {
    // РТП
    document.querySelectorAll('#rtpContainerInParticipants .rtp-name').forEach(select => {
        const currentValue = select.value;
        let optionsHtml = '<option value="">-- Выберите РТП --</option>';
        window.rtpList.forEach(rtp => {
            let text = rtp.name || 'Без имени';
            if (rtp.rank) text += `, ${rtp.rank}`;
            if (rtp.post) text += `, ${rtp.post}`;
            const selected = (rtp.id == currentValue) ? 'selected' : '';
            optionsHtml += `<option value="${rtp.id}" ${selected}>${text}</option>`;
        });
        select.innerHTML = optionsHtml;
    });

    // Участники (подразделения)
    document.querySelectorAll('#participantsContainer .accordion-item').forEach(container => {
        const body = container.querySelector('.accordion-body');
        if (!body) return;

        // Выбор подразделения
        const divisionSelect = body.querySelector('.participant-division');
        if (divisionSelect) {
            const currentVal = divisionSelect.value;
            divisionSelect.innerHTML = divisionOptions.map(opt => `<option value="${opt.code}" ${opt.code == currentVal ? 'selected' : ''}>${opt.name}</option>`).join('');
        }

        // Личный состав
        body.querySelectorAll('.workers-container .worker-type').forEach(select => {
            const currentVal = select.value;
            select.innerHTML = workerOptions.map(opt => `<option value="${opt.code}" ${opt.code == currentVal ? 'selected' : ''}>${opt.name}</option>`).join('');
        });

        // Техника
        body.querySelectorAll('.technics-container .technic-type').forEach(select => {
            const currentVal = select.value;
            select.innerHTML = technicOptions.map(opt => `<option value="${opt.code}" ${opt.code == currentVal ? 'selected' : ''}>${opt.name}</option>`).join('');
        });

        // Стволы
        body.querySelectorAll('.barrels-container .barrel-type').forEach(select => {
            const currentVal = select.value;
            select.innerHTML = barrelOptions.map(opt => `<option value="${opt.code}" ${opt.code == currentVal ? 'selected' : ''}>${opt.name}</option>`).join('');
        });
    });

    // Водоисточники
    document.querySelectorAll('#waterSupplyContainer .water-type').forEach(select => {
        const currentVal = select.value;
        select.innerHTML = waterSupplyTypeOptions.map(opt => `<option value="${opt.code}" ${opt.code == currentVal ? 'selected' : ''}>${opt.name}</option>`).join('');
    });
    document.querySelectorAll('#waterSupplyContainer .water-using').forEach(select => {
        const currentVal = select.value;
        select.innerHTML = waterSupplyUsingOptions.map(opt => `<option value="${opt.code}" ${opt.code == currentVal ? 'selected' : ''}>${opt.name}</option>`).join('');
    });

    // ГАСИ
    document.querySelectorAll('#gasiContainer .gasi-type').forEach(select => {
        const currentVal = select.value;
        select.innerHTML = gasiOptions.map(opt => `<option value="${opt.code}" ${opt.code == currentVal ? 'selected' : ''}>${opt.name}</option>`).join('');
    });
}


// Заполнение всех статических select'ов на странице
function populateAllStaticSelects() {
    populateSelect('source_msg', sourceMsgOptions, 'Система-112');
    populateSelect('municipal_obj', municipalOptions, 'Карабашский ГО');
    populateSelect('type_city', typeCityOptions, 'Город');
    // populateSelect('fire_obj', fireObjOptions, null);
    populateGroupedSelect('fire_obj', fireObjOptions, fireObjCategories, null, true);
    populateSelect('land_category', landCategoryOptions, 'Земли населенных пунктов');
    populateSelect('form_of_ownership', formOfOwnershipOptions, 'Вид формы собственности не установлен');
    populateSelect('reason', reasonOptions, 'Неустановленные причины');
    populateSelect('area_division', divisionOptions, '72 ПСЧ');
    populateSelect('first_division', divisionOptions, '72 ПСЧ');
    populateSelect('first_divisionGFD', divisionOptions, '72 ПСЧ');
    populateSelect('range_fire', rangeFireOptions, '1');
    populateSelect('range_fire_default', rangeFireOptions, '1');
    populateSelect('contributingFactors', contributingFactors, null);
}

// Вспомогательная функция для заполнения конкретного select
function populateSelect(selectId, options, defaultValue, preserveValue = false) {
    const select = document.getElementById(selectId);
    if (!select) return;
    const currentVal = preserveValue ? select.value : null;
    select.innerHTML = '';
    if (defaultValue === null){
        const option = document.createElement('option');
        option.selected = true;
        // option.disabled = true;
        // option.hidden = true;
        select.appendChild(option);
    }
    options.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt.code;
        option.text = opt.name;
        if (preserveValue && currentVal && opt.code == currentVal) {
            option.selected = true;
        } else if (!preserveValue && opt.name === defaultValue) {
            option.selected = true;
        }
        select.appendChild(option);
    });
}

// Управление чекбоксами огнетушащих веществ
document.getElementById('water_check').addEventListener('change', function(e) {
    document.getElementById('water_value').disabled = !e.target.checked;
    if (!e.target.checked) document.getElementById('water_value').value = '';
});
document.getElementById('foam_check').addEventListener('change', function(e) {
    document.getElementById('foam_value').disabled = !e.target.checked;
    if (!e.target.checked) document.getElementById('foam_value').value = '';
});
document.getElementById('dust_check').addEventListener('change', function(e) {
    document.getElementById('dust_value').disabled = !e.target.checked;
    if (!e.target.checked) document.getElementById('dust_value').value = '';
});

// ---------- Кнопка "Заполнить время" ----------
document.getElementById('fillTimeBtn').addEventListener('click', function() {
    const detectionTime = document.getElementById('detection_time').value;
    const distance = parseFloat(document.getElementById('distance_from_FD').value) || 5;
    if (!detectionTime) {
        alert('Сначала заполните время обнаружения!');
        return;
    }
     function addMinutes(time, mins) {
        let [hours, minutes] = time.split(':').map(Number);
        let total = hours * 60 + minutes + mins;
        let newHours = Math.floor(total / 60) % 24;
        let newMinutes = total % 60;
        return `${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}`;
    }
    document.getElementById('msg_time').value = addMinutes(detectionTime, 1);
    document.getElementById('start_time').value = addMinutes(detectionTime, 2);
    let comingTime = addMinutes(detectionTime, distance + 2);
    document.getElementById('coming_time').value = comingTime;
    document.getElementById('first_fire_barrel_time').value = addMinutes(comingTime, 2);
    document.getElementById('localization_time').value = addMinutes(comingTime, 15);
    document.getElementById('licvidation_time').value = addMinutes(comingTime, 30);
    document.getElementById('full_licvidation_time').value = addMinutes(comingTime, 60);
    document.getElementById('return_to_fire_station_time').value = addMinutes(comingTime, 90);
    const detectionDate = document.getElementById('detection_date').value;
    if (detectionDate) {
        document.getElementById('msg_date').value = detectionDate;
        document.getElementById('start_date').value = detectionDate;
        document.getElementById('coming_date').value = detectionDate;
        document.getElementById('first_fire_barrel_date').value = detectionDate;
        document.getElementById('localization_date').value = detectionDate;
        document.getElementById('licvidation_date').value = detectionDate;
        document.getElementById('full_licvidation_date').value = detectionDate;
        document.getElementById('return_to_fire_station_date').value = detectionDate;
    }
});

// ---------- Блоки для РТП (в участниках) ----------
function createRtpBlock(data = null) {
    const id = 'rtp_' + rtpIndex++;
    const div = document.createElement('div');
    div.className = 'row mb-2 dynamic-item';

    let optionsHtml = buildSelectRtp(data);
    
    div.innerHTML = `
        <div class="col-md-5">
            <select class="form-select rtp-name">
                ${optionsHtml}
            </select>
        </div>
        <div class="col-md-3">
            <input type="time" class="form-control rtp-time" step="60" value="${data && data.time_start ? data.time_start : ''}">
        </div>
        <div class="col-md-2">
            <button class="btn btn-danger btn-sm remove-rtp">Удалить</button>
        </div>
    `;
    div.querySelector('.remove-rtp').addEventListener('click', () => div.remove());
    return div;
}

document.getElementById('addRtpInParticipantsBtn').addEventListener('click', function() {
    document.getElementById('rtpContainerInParticipants').appendChild(createRtpBlock());
});

// Удаляем дублирующий обработчик сохранения РТП (был здесь)

// ---------- Динамическое добавление участников (аккордеон) ----------
function createWorkerBlock(workerData = null) {
    const workerDiv = document.createElement('div');
    workerDiv.className = 'row mb-2';
    workerDiv.innerHTML = `
        <div class="col-md-5">
            <select class="form-select worker-type" required>
                ${workerOptions.map(opt => `<option value="${opt.code}" ${workerData && workerData.worker === opt.code ? 'selected' : ''}>${opt.name}</option>`).join('')}
            </select>
        </div>
        <div class="col-md-3">
            <input type="number" class="form-control worker-count" placeholder="Кол-во" min="1" value="${workerData ? workerData.count_firefighting : 1}">
        </div>
        <div class="col-md-2">
            <button class="btn btn-danger btn-sm remove-worker">Удалить</button>
        </div>
    `;
    workerDiv.querySelector('.remove-worker').addEventListener('click', function() {
        workerDiv.remove();
    });
    return workerDiv;
}

function createTechnicBlock(technicData = null) {
    const technicDiv = document.createElement('div');
    technicDiv.className = 'row mb-2';
    technicDiv.innerHTML = `
        <div class="col-md-4">
            <select class="form-select technic-type" required>
                ${technicOptions.map(opt => `<option value="${opt.code}" ${technicData && technicData.type_technic === opt.code ? 'selected' : ''}>${opt.name}</option>`).join('')}
            </select>
        </div>
        <div class="col-md-2">
            <input type="number" class="form-control technic-count" placeholder="Кол-во" min="1" value="${technicData ? technicData.count_technic : 1}">
        </div>
        <div class="col-md-2">
            <input type="number" class="form-control technic-usage" placeholder="Использовалось" min="0" value="${technicData ? technicData.usage_technic : 1}">
        </div>
        <div class="col-md-2">
            <button class="btn btn-danger btn-sm remove-technic">Удалить</button>
        </div>
    `;
    technicDiv.querySelector('.remove-technic').addEventListener('click', function() {
        technicDiv.remove();
    });
    return technicDiv;
}

function createBarrelBlock(barrelData = null) {
    const barrelDiv = document.createElement('div');
    barrelDiv.className = 'row mb-2';
    barrelDiv.innerHTML = `
        <div class="col-md-5">
            <select class="form-select barrel-type" required>
                ${barrelOptions.map(opt => `<option value="${opt.code}" ${barrelData && barrelData.firefighting_barrel === opt.code ? 'selected' : ''}>${opt.name}</option>`).join('')}
            </select>
        </div>
        <div class="col-md-3">
            <input type="number" class="form-control barrel-count" placeholder="Кол-во" min="1" value="${barrelData ? barrelData.count_firefighting_barrel : 1}">
        </div>
        <div class="col-md-2">
            <button class="btn btn-danger btn-sm remove-barrel">Удалить</button>
        </div>
    `;
    barrelDiv.querySelector('.remove-barrel').addEventListener('click', function() {
        barrelDiv.remove();
    });
    return barrelDiv;
}

function createParticipantBlock(participantData = null) {
    const id = participantIndex++;
    const accordionId = `collapse-participant-${id}`;
    const headerId = `heading-participant-${id}`;

    const container = document.createElement('div');
    container.className = 'accordion-item';
    container.id = `participant_${id}`;

    const headerDiv = document.createElement('h2');
    headerDiv.className = 'accordion-header';
    headerDiv.id = headerId;
    const button = document.createElement('button');
    button.className = 'accordion-button';
    button.type = 'button';
    button.setAttribute('data-bs-toggle', 'collapse');
    button.setAttribute('data-bs-target', `#${accordionId}`);
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-controls', accordionId);
    console.log('participantData', participantData);
    const division = participantData ? divisionOptions.find(obj => obj.code == participantData.division) : null
    button.textContent = division ? `Подразделение: ${division.name}` : 'Новое подразделение';
    headerDiv.appendChild(button);
    container.appendChild(headerDiv);

    const collapseDiv = document.createElement('div');
    collapseDiv.id = accordionId;
    collapseDiv.className = 'accordion-collapse collapse show';
    collapseDiv.setAttribute('aria-labelledby', headerId);
    collapseDiv.setAttribute('data-bs-parent', '#participantsContainer');
    const bodyDiv = document.createElement('div');
    bodyDiv.className = 'accordion-body';

    // убрал общее количество л.с
    bodyDiv.innerHTML = `
        <div class="row">
            <div class="col-md-4">
                <label class="form-label">Подразделение</label>
                <select class="form-select participant-division">
                    ${divisionOptions.map(opt => `<option value="${opt.code}" ${participantData && participantData.division === opt.code ? 'selected' : ''}>${opt.name}</option>`).join('')}
                </select>
            </div>
            
            <div class="col-md-2">
                <label class="form-label">Звенья ГДЗС</label>
                <input type="number" class="form-control participant-gdzs-number" min="0" value="${participantData ? participantData.number_GDZS_branches : 0}">
            </div>
            <div class="col-md-2">
                <label class="form-label">Время ГДЗС (мин)</label>
                <input type="number" class="form-control participant-gdzs-time" min="0" value="${participantData ? participantData.time_work_GDZS_branches : 0}">
            </div>
            <div class="col-md-2">
                <button class="btn btn-danger btn-sm remove-participant mt-4">Удалить</button>
            </div>
        </div>
        <hr>
        <h6>Личный состав</h6>
        <div class="workers-container"></div>
        <button class="btn btn-secondary btn-sm add-worker">+ Добавить л/с</button>
        <hr>
        <h6>Техника</h6>
        <div class="technics-container"></div>
        <button class="btn btn-secondary btn-sm add-technic">+ Добавить технику</button>
        <hr>
        <h6>Стволы</h6>
        <div class="barrels-container"></div>
        <button class="btn btn-secondary btn-sm add-barrel">+ Добавить ствол</button>
    `;

    collapseDiv.appendChild(bodyDiv);
    container.appendChild(collapseDiv);

    const workersContainer = bodyDiv.querySelector('.workers-container');
    const technicsContainer = bodyDiv.querySelector('.technics-container');
    const barrelsContainer = bodyDiv.querySelector('.barrels-container');

    bodyDiv.querySelector('.add-worker').addEventListener('click', function() {
        workersContainer.appendChild(createWorkerBlock());
    });
    bodyDiv.querySelector('.add-technic').addEventListener('click', function() {
        technicsContainer.appendChild(createTechnicBlock());
    });
    bodyDiv.querySelector('.add-barrel').addEventListener('click', function() {
        barrelsContainer.appendChild(createBarrelBlock());
    });
    bodyDiv.querySelector('.remove-participant').addEventListener('click', function() {
        container.remove();
    });

    const divisionSelect = bodyDiv.querySelector('.participant-division');
    divisionSelect.addEventListener('change', function() {
        const selectedOpt = divisionOptions.find(opt => opt.code == divisionSelect.value);
        button.textContent = `Подразделение: ${selectedOpt ? selectedOpt.name : ''}`;
    });

    if (participantData) {
        if (participantData.worker) {
            participantData.worker.forEach(w => {
                workersContainer.appendChild(createWorkerBlock(w));
            });
        }
        if (participantData.list_technic) {
            participantData.list_technic.forEach(t => {
                technicsContainer.appendChild(createTechnicBlock(t));
            });
        }
        if (participantData.list_ff_barrel) {
            participantData.list_ff_barrel.forEach(b => {
                barrelsContainer.appendChild(createBarrelBlock(b));
            });
        }
    }

    return container;
}

document.getElementById('addParticipantBtn').addEventListener('click', function() {
    const container = document.getElementById('participantsContainer');
    container.appendChild(createParticipantBlock());
});

// ---------- Водоисточники ----------
function createWaterSupplyBlock(data = null) {
    const id = 'water_' + waterSupplyIndex++;
    const div = document.createElement('div');
    div.className = 'row mb-2 dynamic-item';
    div.innerHTML = `
        <div class="col-md-5">
            <select class="form-select water-type">
                ${waterSupplyTypeOptions.map(opt => `<option value="${opt.code}" ${data && data.type_water_supply === opt.code ? 'selected' : ''}>${opt.name}</option>`).join('')}
            </select>
        </div>
        <div class="col-md-5">
            <select class="form-select water-using">
                ${waterSupplyUsingOptions.map(opt => `<option value="${opt.code}" ${data && data.using_water_supply === opt.code ? 'selected' : ''}>${opt.name}</option>`).join('')}
            </select>
        </div>
        <div class="col-md-2">
            <button class="btn btn-danger btn-sm remove-water">Удалить</button>
        </div>
    `;
    div.querySelector('.remove-water').addEventListener('click', () => div.remove());
    return div;
}

document.getElementById('addWaterSupplyBtn').addEventListener('click', function() {
    document.getElementById('waterSupplyContainer').appendChild(createWaterSupplyBlock());
});

// ---------- АСИ ----------
function createGasiBlock(data = null) {
    const id = 'gasi_' + gasiIndex++;
    const div = document.createElement('div');
    div.className = 'row mb-2 dynamic-item';
    div.innerHTML = `
        <div class="col-md-5">
            <select class="form-select gasi-type">
                ${gasiOptions.map(opt => `<option value="${opt.code}" ${data && data.type_gasi === opt.code ? 'selected' : ''}>${opt.name}</option>`).join('')}
            </select>
        </div>
        <div class="col-md-3">
            <input type="number" class="form-control gasi-count" placeholder="Кол-во" min="1" value="${data ? data.count_gasi : 1}">
        </div>
        <div class="col-md-2">
            <button class="btn btn-danger btn-sm remove-gasi">Удалить</button>
        </div>
    `;
    div.querySelector('.remove-gasi').addEventListener('click', () => div.remove());
    return div;
}

document.getElementById('addGasiBtn').addEventListener('click', function() {
    document.getElementById('gasiContainer').appendChild(createGasiBlock());
});

// ---------- Вспомогательная функция для установки select по тексту ----------
function setSelectByText(selectId, text) {
    const select = document.getElementById(selectId);
    if (!select || !text) return;
    for (let i = 0; i < select.options.length; i++) {
        if (select.options[i].value === text) {
            select.selectedIndex = i;
            break;
        }
    }
}

// ---------- Сбор данных в JSON ----------
function collectData() {
    const data = {};

    data.obj_fire = {
        number_card: parseInt(document.getElementById('number_card').value) || null,
        source_msg_about_fire: document.getElementById('source_msg').value,
        note: document.getElementById('note').value,
        municipal_obj: document.getElementById('municipal_obj').value,
        type_city: document.getElementById('type_city').value,
        adress: document.getElementById('adress').value,
        fire_obj: document.getElementById('fire_obj').value,
        info: document.getElementById('info').value,
        is_card: document.getElementById('is_card').checked,
        // is_plan: document.getElementById('is_plan').checked,
        is_reglament: document.getElementById('is_reglament').checked,
        land_category: document.getElementById('land_category').value,
        owner: document.getElementById('owner').value,
        form_of_ownership: document.getElementById('form_of_ownership').value,
        reason: document.getElementById('reason').value,
        intoxication: document.getElementById('intoxication').value === 'true'
    };

    data.processing_FF = {
        area_division: document.getElementById('area_division').value,
        first_division: document.getElementById('first_division').value,
        first_divisionGFD: document.getElementById('first_divisionGFD').value,
        detection_date: document.getElementById('detection_date').value || null,
        detection_time: document.getElementById('detection_time').value || null,
        msg_date: document.getElementById('msg_date').value || null,
        msg_time: document.getElementById('msg_time').value || null,
        start_date: document.getElementById('start_date').value || null,
        start_time: document.getElementById('start_time').value || null,
        coming_date: document.getElementById('coming_date').value || null,
        coming_time: document.getElementById('coming_time').value || null,
        first_fire_barrel_date: document.getElementById('first_fire_barrel_date').value || null,
        first_fire_barrel_time: document.getElementById('first_fire_barrel_time').value || null,
        localization_date: document.getElementById('localization_date').value || null,
        localization_time: document.getElementById('localization_time').value || null,
        licvidation_date: document.getElementById('licvidation_date').value || null,
        licvidation_time: document.getElementById('licvidation_time').value || null,
        full_licvidation_date: document.getElementById('full_licvidation_date').value || null,
        full_licvidation_time: document.getElementById('full_licvidation_time').value || null,
        return_to_fire_station_date: document.getElementById('return_to_fire_station_date').value || null,
        return_to_fire_station_time: document.getElementById('return_to_fire_station_time').value || null,
        create_staff_date: document.getElementById('create_staff_date').value || null,
        create_staff_time: document.getElementById('create_staff_time').value || null,
        area_fire_coming: parseFloat(document.getElementById('area_fire_coming').value) || null,
        area_fire_localization: parseFloat(document.getElementById('area_fire_localization').value) || null,
        distance_from_FD: parseFloat(document.getElementById('distance_from_FD').value) || null,
        distance_from_water_supply: parseFloat(document.getElementById('distance_from_water_supply').value) || null,
        range_fire: document.getElementById('range_fire').value,
        range_fire_default: document.getElementById('range_fire_default').value,
        planned_tech: parseFloat(document.getElementById('planned_tech').value) || null,
        planned_personnel: parseFloat(document.getElementById('planned_personnel').value) || null,
        firefighter_substanses: {
            water: document.getElementById('water_check').checked ? parseFloat(document.getElementById('water_value').value) : null,
            foam: document.getElementById('foam_check').checked ? parseFloat(document.getElementById('foam_value').value) : null,
            dust: document.getElementById('dust_check').checked ? parseFloat(document.getElementById('dust_value').value) : null
        },
        foam_low: document.getElementById('foam_low').checked,
        foam_medium: document.getElementById('foam_medium').checked,
        foam_high: document.getElementById('foam_high').checked,
        water_compact: document.getElementById('water_compact').checked,
        water_sprayed: document.getElementById('water_sprayed').checked,
        contributing_factors: document.getElementById('contributingFactors').value
    };

    data.list_rtp = [];
    document.querySelectorAll('#rtpContainerInParticipants .dynamic-item').forEach(rtpDiv => {
        console.log(rtpDiv.querySelector('.rtp-name').value);
        
        data.list_rtp.push({
            name: rtpDiv.querySelector('.rtp-name').value, // здесь сохраняется id, но поле называется name (проблема)
            time_start: rtpDiv.querySelector('.rtp-time').value || null
        });
    });

    data.participants = [];
    document.querySelectorAll('#participantsContainer .accordion-item').forEach(participantDiv => {
        const bodyDiv = participantDiv.querySelector('.accordion-body');
        const participant = {
            division: bodyDiv.querySelector('.participant-division').value,
            // count_firefighting: parseInt(bodyDiv.querySelector('.participant-count').value) || 0, 
            worker: [],
            list_technic: [],
            list_ff_barrel: [],
            number_GDZS_branches: parseInt(bodyDiv.querySelector('.participant-gdzs-number').value) || 0,
            time_work_GDZS_branches: parseInt(bodyDiv.querySelector('.participant-gdzs-time').value) || 0
        };
        bodyDiv.querySelectorAll('.workers-container .row').forEach(workerRow => {
            participant.worker.push({
                worker: workerRow.querySelector('.worker-type').value,
                count_firefighting: parseInt(workerRow.querySelector('.worker-count').value) || 1
            });
        });
        bodyDiv.querySelectorAll('.technics-container .row').forEach(techRow => {
            participant.list_technic.push({
                type_technic: techRow.querySelector('.technic-type').value,
                count_technic: parseInt(techRow.querySelector('.technic-count').value) || 1,
                usage_technic: parseInt(techRow.querySelector('.technic-usage').value) || 0
            });
        });
        bodyDiv.querySelectorAll('.barrels-container .row').forEach(barrelRow => {
            participant.list_ff_barrel.push({
                firefighting_barrel: barrelRow.querySelector('.barrel-type').value,
                count_firefighting_barrel: parseInt(barrelRow.querySelector('.barrel-count').value) || 1
            });
        });
        data.participants.push(participant);
    });

    data.services = {
        police_time: document.getElementById('police_time').value || null,
        ambulace_time: document.getElementById('ambulace_time').value || null,
        energy_services_time: document.getElementById('energy_services_time').value || null,
        gas_service_time: document.getElementById('gas_service_time').value || null,
        spt_time: document.getElementById('spt_time').value || null,
        rescue_time: document.getElementById('rescue_time').value || null,
        fsb_time: document.getElementById('fsb_time').value || null,
        rus_gvardia_time: document.getElementById('rus_gvardia_time').value || null,
        oper_time: document.getElementById('oper_time').value || null,
        forest_firefighter_count: parseInt(document.getElementById('forest_firefighter_count').value) || null,
        forest_firefighter_technic_count: parseInt(document.getElementById('forest_firefighter_technic_count').value) || null,
        municipal_firefighter_count: parseInt(document.getElementById('municipal_firefighter_count').value) || null,
        municipal_firefighter_technic_count: parseInt(document.getElementById('municipal_firefighter_technic_count').value) || null
    };

    data.result_fire = {
        sum_damage: parseFloat(document.getElementById('sum_damage').value) || null,
        destroyed_note: document.getElementById('destroyed_note').value,
        destroyed_area: parseFloat(document.getElementById('destroyed_area').value) || null,
        damage_note: document.getElementById('damage_note').value,
        damage_area: parseFloat(document.getElementById('damage_area').value) || null,
        building_destroy: parseInt(document.getElementById('building_destroy').value) || null,
        technics_destroy: parseInt(document.getElementById('technics_destroy').value) || null,
        cattle_dead: parseInt(document.getElementById('cattle_dead').value) || null,
        small_cattle_dead: parseInt(document.getElementById('small_cattle_dead').value) || null,
        dead_all: parseInt(document.getElementById('dead_all').value) || null,
        dead_children: parseInt(document.getElementById('dead_children').value) || null,
        dead_ff: parseInt(document.getElementById('dead_ff').value) || null,
        dead_time: document.getElementById('dead_time').value || null,
        dead_note: document.getElementById('dead_note').value,
        wound_all: parseInt(document.getElementById('wound_all').value) || null,
        wound_children: parseInt(document.getElementById('wound_children').value) || null,
        wound_ff: parseInt(document.getElementById('wound_ff').value) || null,
        wound_note: document.getElementById('wound_note').value
    };

    data.saved = {
        sum_saved: parseFloat(document.getElementById('sum_saved').value) || null,
        evacuated_all: parseInt(document.getElementById('evacuated_all').value) || null,
        evacuated_children: parseInt(document.getElementById('evacuated_children').value) || null,
        evacuated_technic: parseInt(document.getElementById('evacuated_technic').value) || null,
        people_all: parseInt(document.getElementById('people_all').value) || null,
        children_all: parseInt(document.getElementById('children_all').value) || null,
        using_gasi_using_spare_set_all: parseInt(document.getElementById('using_gasi_using_spare_set_all').value) || null,
        using_gasi_using_spare_set_children: parseInt(document.getElementById('using_gasi_using_spare_set_children').value) || null,
        using_gasi_using_ladder_all: parseInt(document.getElementById('using_gasi_using_ladder_all').value) || null,
        using_gasi_using_ladder_children: parseInt(document.getElementById('using_gasi_using_ladder_children').value) || null,
        using_gasi_escort_all: parseInt(document.getElementById('using_gasi_escort_all').value) || null,
        using_gasi_escort_children: parseInt(document.getElementById('using_gasi_escort_children').value) || null,
        using_ladder_all: parseInt(document.getElementById('using_ladder_all').value) || null,
        using_ladder_children: parseInt(document.getElementById('using_ladder_children').value) || null,
        using_escort_all: parseInt(document.getElementById('using_escort_all').value) || null,
        using_escort_children: parseInt(document.getElementById('using_escort_children').value) || null,
        evacuated_usage_technic: parseInt(document.getElementById('evacuated_usage_technic').value) || null
    };

    data.list_water_supply = [];
    document.querySelectorAll('#waterSupplyContainer .dynamic-item').forEach(wsDiv => {
        data.list_water_supply.push({
            type_water_supply: wsDiv.querySelector('.water-type').value,
            using_water_supply: wsDiv.querySelector('.water-using').value
        });
    });

    data.list_gasi = [];
    document.querySelectorAll('#gasiContainer .dynamic-item').forEach(gasiDiv => {
        data.list_gasi.push({
            type_gasi: gasiDiv.querySelector('.gasi-type').value,
            count_gasi: parseInt(gasiDiv.querySelector('.gasi-count').value) || 1
        });
    });

    return data;
}


function populateForm(data) {
    // Объект пожара
    document.getElementById('number_card').value = data.obj_fire.number_card || '';
    setSelectByText('source_msg', data.obj_fire.source_msg_about_fire);
    document.getElementById('note').value = data.obj_fire.note || '';
    setSelectByText('municipal_obj', data.obj_fire.municipal_obj);
    setSelectByText('type_city', data.obj_fire.type_city);
    document.getElementById('adress').value = data.obj_fire.adress || '';
    setSelectByText('fire_obj', data.obj_fire.fire_obj);
    document.getElementById('info').value = data.obj_fire.info || '';
    document.getElementById('is_card').checked = data.obj_fire.is_card || false;
    document.getElementById('is_reglament').checked = data.obj_fire.is_reglament || false;
    setSelectByText('land_category', data.obj_fire.land_category);
    setSelectByText('form_of_ownership', data.obj_fire.form_of_ownership);
    document.getElementById('owner').value = data.obj_fire.owner || '';
    document.getElementById('intoxication').value = data.obj_fire.intoxication ? 'true' : 'false';
    setSelectByText('reason', data.obj_fire.reason);

    // Этапы
    setSelectByText('area_division', data.processing_FF.area_division);
    setSelectByText('first_division', data.processing_FF.first_division);
    setSelectByText('first_divisionGFD', data.processing_FF.first_divisionGFD);
    document.getElementById('detection_date').value = data.processing_FF.detection_date || '';
    document.getElementById('detection_time').value = data.processing_FF.detection_time || '';
    document.getElementById('msg_date').value = data.processing_FF.msg_date || '';
    document.getElementById('msg_time').value = data.processing_FF.msg_time || '';
    document.getElementById('start_date').value = data.processing_FF.start_date || '';
    document.getElementById('start_time').value = data.processing_FF.start_time || '';
    document.getElementById('coming_date').value = data.processing_FF.coming_date || '';
    document.getElementById('coming_time').value = data.processing_FF.coming_time || '';
    document.getElementById('first_fire_barrel_date').value = data.processing_FF.first_fire_barrel_date || '';
    document.getElementById('first_fire_barrel_time').value = data.processing_FF.first_fire_barrel_time || '';
    document.getElementById('localization_date').value = data.processing_FF.localization_date || '';
    document.getElementById('localization_time').value = data.processing_FF.localization_time || '';
    document.getElementById('licvidation_date').value = data.processing_FF.licvidation_date || '';
    document.getElementById('licvidation_time').value = data.processing_FF.licvidation_time || '';
    document.getElementById('full_licvidation_date').value = data.processing_FF.full_licvidation_date || '';
    document.getElementById('full_licvidation_time').value = data.processing_FF.full_licvidation_time || '';
    document.getElementById('return_to_fire_station_date').value = data.processing_FF.return_to_fire_station_date || '';
    document.getElementById('return_to_fire_station_time').value = data.processing_FF.return_to_fire_station_time || '';
    document.getElementById('create_staff_date').value = data.processing_FF.create_staff_date || '';
    document.getElementById('create_staff_time').value = data.processing_FF.create_staff_time || '';
    document.getElementById('area_fire_coming').value = data.processing_FF.area_fire_coming || '';
    document.getElementById('area_fire_localization').value = data.processing_FF.area_fire_localization || '';
    document.getElementById('distance_from_FD').value = data.processing_FF.distance_from_FD || '';
    document.getElementById('distance_from_water_supply').value = data.processing_FF.distance_from_water_supply || '';
    setSelectByText('range_fire', data.processing_FF.range_fire);
    setSelectByText('range_fire_default', data.processing_FF.range_fire_default);

    if (data.processing_FF.planned_tech) document.getElementById('planned_tech').value = data.processing_FF.planned_tech;
    if (data.processing_FF.planned_personnel) document.getElementById('planned_personnel').value = data.processing_FF.planned_personnel;
        else updatePlannedByRank();
    // Огнетушащие
    const waterVal = data.processing_FF.firefighter_substanses.water;
    if (waterVal !== null && waterVal !== undefined) {
        document.getElementById('water_check').checked = true;
        document.getElementById('water_value').disabled = false;
        document.getElementById('water_value').value = waterVal;
    } else {
        document.getElementById('water_check').checked = false;
        document.getElementById('water_value').disabled = true;
        document.getElementById('water_value').value = '';
    }
    const foamVal = data.processing_FF.firefighter_substanses.foam;
    if (foamVal !== null && foamVal !== undefined) {
        document.getElementById('foam_check').checked = true;
        document.getElementById('foam_value').disabled = false;
        document.getElementById('foam_value').value = foamVal;
    } else {
        document.getElementById('foam_check').checked = false;
        document.getElementById('foam_value').disabled = true;
        document.getElementById('foam_value').value = '';
    }
    const dustVal = data.processing_FF.firefighter_substanses.dust;
    if (dustVal !== null && dustVal !== undefined) {
        document.getElementById('dust_check').checked = true;
        document.getElementById('dust_value').disabled = false;
        document.getElementById('dust_value').value = dustVal;
    } else {
        document.getElementById('dust_check').checked = false;
        document.getElementById('dust_value').disabled = true;
        document.getElementById('dust_value').value = '';
    }

    // Новые поля
    document.getElementById('foam_low').checked = data.processing_FF.foam_low || false;
    document.getElementById('foam_medium').checked = data.processing_FF.foam_medium || false;
    document.getElementById('foam_high').checked = data.processing_FF.foam_high || false;
    document.getElementById('water_compact').checked = data.processing_FF.water_compact || false;
    document.getElementById('water_sprayed').checked = data.processing_FF.water_sprayed || false;
    setSelectByText('contributingFactors', data.processing_FF.contributing_factors);

    // РТП
    const rtpContainer = document.getElementById('rtpContainerInParticipants');
    rtpContainer.innerHTML = '';
    rtpIndex = 0;
    if (data.list_rtp) {
        data.list_rtp.forEach(r => {
            rtpContainer.appendChild(createRtpBlock(r));
        });
    }

    // Участники
    const participantsContainer = document.getElementById('participantsContainer');
    participantsContainer.innerHTML = '';
    participantIndex = 0;
    if (data.participants) {
        data.participants.forEach(p => {
            participantsContainer.appendChild(createParticipantBlock(p));
        });
    }

    // Службы
    document.getElementById('police_time').value = data.services.police_time || '';
    document.getElementById('ambulace_time').value = data.services.ambulace_time || '';
    document.getElementById('energy_services_time').value = data.services.energy_services_time || '';
    document.getElementById('gas_service_time').value = data.services.gas_service_time || '';
    document.getElementById('spt_time').value = data.services.spt_time || '';
    document.getElementById('rescue_time').value = data.services.rescue_time || '';
    document.getElementById('fsb_time').value = data.services.fsb_time || '';
    document.getElementById('rus_gvardia_time').value = data.services.rus_gvardia_time || '';
    document.getElementById('oper_time').value = data.services.oper_time || '';
    document.getElementById('forest_firefighter_count').value = data.services.forest_firefighter_count || '';
    document.getElementById('forest_firefighter_technic_count').value = data.services.forest_firefighter_technic_count || '';
    document.getElementById('municipal_firefighter_count').value = data.services.municipal_firefighter_count || '';
    document.getElementById('municipal_firefighter_technic_count').value = data.services.municipal_firefighter_technic_count || '';

    // Последствия
    document.getElementById('sum_damage').value = data.result_fire.sum_damage || '';
    document.getElementById('destroyed_note').value = data.result_fire.destroyed_note || '';
    document.getElementById('destroyed_area').value = data.result_fire.destroyed_area || '';
    document.getElementById('damage_note').value = data.result_fire.damage_note || '';
    document.getElementById('damage_area').value = data.result_fire.damage_area || '';
    document.getElementById('building_destroy').value = data.result_fire.building_destroy || '';
    document.getElementById('technics_destroy').value = data.result_fire.technics_destroy || '';
    document.getElementById('cattle_dead').value = data.result_fire.cattle_dead || '';
    document.getElementById('small_cattle_dead').value = data.result_fire.small_cattle_dead || '';
    document.getElementById('dead_all').value = data.result_fire.dead_all || '';
    document.getElementById('dead_children').value = data.result_fire.dead_children || '';
    document.getElementById('dead_ff').value = data.result_fire.dead_ff || '';
    document.getElementById('dead_time').value = data.result_fire.dead_time || '';
    document.getElementById('dead_note').value = data.result_fire.dead_note || '';
    document.getElementById('wound_all').value = data.result_fire.wound_all || '';
    document.getElementById('wound_children').value = data.result_fire.wound_children || '';
    document.getElementById('wound_ff').value = data.result_fire.wound_ff || '';
    document.getElementById('wound_note').value = data.result_fire.wound_note || '';

    // Спасено
    document.getElementById('sum_saved').value = data.saved.sum_saved || '';
    document.getElementById('evacuated_all').value = data.saved.evacuated_all || '';
    document.getElementById('evacuated_children').value = data.saved.evacuated_children || '';
    document.getElementById('evacuated_technic').value = data.saved.evacuated_technic || '';
    document.getElementById('people_all').value = data.saved.people_all || '';
    document.getElementById('children_all').value = data.saved.children_all || '';
    document.getElementById('using_gasi_using_spare_set_all').value = data.saved.using_gasi_using_spare_set_all || '';
    document.getElementById('using_gasi_using_spare_set_children').value = data.saved.using_gasi_using_spare_set_children || '';
    document.getElementById('using_gasi_using_ladder_all').value = data.saved.using_gasi_using_ladder_all || '';
    document.getElementById('using_gasi_using_ladder_children').value = data.saved.using_gasi_using_ladder_children || '';
    document.getElementById('using_gasi_escort_all').value = data.saved.using_gasi_escort_all || '';
    document.getElementById('using_gasi_escort_children').value = data.saved.using_gasi_escort_children || '';
    document.getElementById('using_ladder_all').value = data.saved.using_ladder_all || '';
    document.getElementById('using_ladder_children').value = data.saved.using_ladder_children || '';
    document.getElementById('using_escort_all').value = data.saved.using_escort_all || '';
    document.getElementById('using_escort_children').value = data.saved.using_escort_children || '';
    document.getElementById('evacuated_usage_technic').value = data.saved.evacuated_usage_technic || '';

    // Водоисточники
    const waterSupplyContainer = document.getElementById('waterSupplyContainer');
    waterSupplyContainer.innerHTML = '';
    waterSupplyIndex = 0;
    if (data.list_water_supply) {
        data.list_water_supply.forEach(ws => {
            waterSupplyContainer.appendChild(createWaterSupplyBlock(ws));
        });
    }

    // ГАСИ
    const gasiContainer = document.getElementById('gasiContainer');
    gasiContainer.innerHTML = '';
    gasiIndex = 0;
    if (data.list_gasi) {
        data.list_gasi.forEach(g => {
            gasiContainer.appendChild(createGasiBlock(g));
        });
    }
}

// ---------- Сохранение  ----------
document.getElementById('saveBtn').addEventListener('click', function() {
    const jsonData = collectData();
    saveToServer(jsonData);
    loadCardsList();
});

// Запуск загрузки после полной загрузки DOM
document.addEventListener('DOMContentLoaded', loadReferenceData);