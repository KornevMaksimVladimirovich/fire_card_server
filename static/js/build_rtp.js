window.rtpList = [];

// ================== Работа с РТП на сервере ==================

// Загрузить список РТП с сервера
async function loadRtpList() {
    try {
        const response = await fetch(`${API_BASE}/rtp`);
        console.log(response);
        
        if (!response.ok) throw new Error('Ошибка загрузки списка РТП');
        window.rtpList = await response.json();
        console.log(window.rtpList);
        
        refreshAllRtpSelects();
        fillRtpSelect(); // обновить выпадающий список составителей
    } catch (error) {
        console.error('Не удалось загрузить список РТП:', error);
        window.rtpList = [];
    }
}

// Отправить нового РТП на сервер
async function saveRtpToServer(rtpData) {
    console.log(rtpData);
    
    const response = await fetch(`${API_BASE}/rtp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rtpData)
    });
    if (!response.ok) throw new Error('Ошибка сохранения РТП');
    return await response.json(); // ожидаем объект с присвоенным id
}

// ================== Работа с выпадающим списком составителей ==================


function buildTitleRTP(rtp){
    let text = ''
    if (rtp.post) text = `${rtp.post}`;
    if (rtp.rank) text += ` ${rtp.rank}`;
    text += ' ' + rtp.name || 'Без имени';
    // const selected = (rtp.id == currentValue) ? 'selected' : '';
    // optionsHtml += `<option value="${rtp.id}" ${selected}>${text}</option>`;
    return text;
}


function buildSelectRtp(data=null){
    let optionsHtml = '<option value="">-- Выберите РТП --</option>';
    window.rtpList.forEach(rtp => {
        const selected = (data && data.name == rtp.id) ? 'selected' : '';
        optionsHtml += `<option value="${rtp.id}" ${selected}>${buildTitleRTP(rtp)}</option>`;
    });
    return optionsHtml
}

// Заполнить select составителей данными из window.rtpList
function fillRtpSelect(select) {
    if (!select) return;

    const currentValue = select.value; // сохраняем текущий выбор (если есть)

    select.innerHTML =  buildSelectRtp();
    

    // Восстанавливаем выбор, если id всё ещё существует
    if (currentValue && window.rtpList.some(rtp => rtp.id == currentValue)) {
        select.value = currentValue;
    }

    // toggleGenerateButton(); // обновить состояние кнопки "Сформировать карточку"
}

// Активировать/деактивировать кнопку формирования документа
function toggleGenerateButton() {
    const select = document.getElementById('docAuthorSelect');
    // const btn = document.getElementById('generateDocCardFireBtn');    
    Array.from(document.getElementsByClassName('btnBuildLinkToDoc')).forEach(btn => {
        if (select && btn) {
            btn.disabled = !select.value;
        }
    })
}

// Обработчик нажатия на кнопку "Сформировать карточку"
function onGenerateDocument() {
    const select = document.getElementById('docAuthorSelect');
    if (!select || !select.value) {
        alert('Сначала выберите составителя');
        return;
    }
    const selectedId = select.value;
    const selectedRtp = window.rtpList.find(rtp => rtp.id == selectedId);
    if (!selectedRtp) {
        alert('Выбранный РТП не найден');
        return;
    }
    // Здесь можно вызвать реальную функцию генерации документа
    alert(`Документ будет сформирован от имени: ${selectedRtp.name} (${selectedRtp.rank} ${selectedRtp.post})`);
}

// ================== Инициализация при загрузке страницы ==================
document.addEventListener('DOMContentLoaded', () => {
    // Загружаем список РТП с сервера
    loadRtpList();

    // Загружаем список карточек (если функция существует)
    if (typeof loadCardsList === 'function') {
        loadCardsList();
    }

    // Привязываем обработчики для вкладки "Доп. элементы"
    const select = document.getElementById('docAuthorSelect');
    if (select) {
        select.addEventListener('change', toggleGenerateButton);
    }
    const genBtn = document.getElementById('generateDocCardFireBtn');
    if (genBtn) {
        genBtn.addEventListener('click', onGenerateDocument);
    }
});


// ================== Обновление всех селектов РТП на странице ==================
function refreshAllRtpSelects() {
    // 1. Обновляем select составителя документа
    let select = document.getElementById('docAuthorSelect');
    if (select){
        fillRtpSelect(select);
        toggleGenerateButton(); 
    }
    select = document.getElementById('#rtpContainerInParticipants .rtp-name');
    if (select) fillRtpSelect(select);
}

// ================== Обработчик создания нового РТП (модальное окно) ==================
document.getElementById('saveNewRtpBtn')?.addEventListener('click', async () => {
    // Собираем данные из формы
    const name = document.getElementById('newRtpName').value.trim();
    const rtp_officer_category = document.getElementById('newRtpCategory').value;
    const rank = document.getElementById('newRtpRank').value;
    const post = document.getElementById('newRtpPost').value.trim();

    if (!name || !rtp_officer_category || !rank || !post) {
        // rank для работников не нужен
        alert('Заполните все поля');
        return;
    }

    let newRtpData = { name, rtp_officer_category, rank, post };

    try {
        // Отправляем на сервер
        const idSavedRtp = await saveRtpToServer(newRtpData);

        // Добавляем полученный объект в локальный массив
        console.log('idSavedRtp', idSavedRtp);
        
        newRtpData['id'] = idSavedRtp['id'];
        window.rtpList.push(newRtpData);

        // Обновляем все селекты РТП
        refreshAllRtpSelects();

        // Закрываем модальное окно (Bootstrap 5)
        const modal = bootstrap.Modal.getInstance(document.getElementById('createRtpModal'));
        modal.hide();

        // Очищаем поля формы
        document.getElementById('newRtpName').value = '';
        document.getElementById('newRtpCategory').value = '';
        document.getElementById('newRtpRank').value = '';
        document.getElementById('newRtpPost').value = '';
    } catch (error) {
        console.error('Ошибка:', error);
        alert('Не удалось сохранить РТП. Попробуйте снова.');
    }
});

// Массив званий (от мл.сержанта до полковника)
const rankOptions = [
    "младший сержант внутренней службы",
    "сержант внутренней службы",
    "старший сержант внутренней службы",
    "прапорщик внутренней службы",
    "старший прапорщик внутренней службы",
    "лейтенант внутренней службы",
    "старший лейтенант внутренней службы",
    "капитан внутренней службы",
    "майор внутренней службы",
    "подполковник внутренней службы",
    "полковник внутренней службы"
];

// Заполнение селекта категорий РТП в модальном окне
function populateRtpCategorySelect() {
    const select = document.getElementById('newRtpCategory');
    if (!select) return;
    select.innerHTML = '';
    rtpOfficerCategories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.code; // или cat.name, но для простоты используем code
        option.text = cat.name;
        select.appendChild(option);
    });
}
// Заполнение селекта званий в модальном окне
function populateRtpRankSelect() {
    const select = document.getElementById('newRtpRank');
    if (!select) return;
    select.innerHTML = '';
    rankOptions.forEach(rank => {
        const option = document.createElement('option');
        option.value = rank;
        option.text = rank;
        select.appendChild(option);
    });
}