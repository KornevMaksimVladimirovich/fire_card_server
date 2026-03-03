window.rtpList = [];

// ================== Работа с РТП на сервере ==================

// Загрузить список РТП с сервера
async function loadRtpList() {
    try {
        const response = await fetch(`${API_BASE}/rtp`);
        // console.log(response);
        
        if (!response.ok) throw new Error('Ошибка загрузки списка РТП');
        window.rtpList = await response.json();
        // console.log(window.rtpList);
        
        refreshAllRtpSelects();
        // fillRtpSelect(); // обновить выпадающий список составителей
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

// Обновить существующего РТП на сервере
async function updateRtpOnServer(rtpId, rtpData) {
    const response = await fetch(`${API_BASE}/rtp/${rtpId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rtpData)
    });
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('РТП не найден');
        }
        throw new Error('Ошибка обновления РТП');
    }
    return await response.json(); // возвращает обновлённый объект
}

// Удалить РТП на сервере
async function deleteRtpOnServer(rtpId) {
    const response = await fetch(`${API_BASE}/rtp/${rtpId}`, {
        method: 'DELETE'
    });
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('РТП не найден');
        }
        throw new Error('Ошибка удаления РТП');
    }
    // при статусе 204 No Content ответ пустой
    return true;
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

    // ================== Обработчик создания нового РТП (модальное окно) ==================
    document.getElementById('saveNewRtpBtn')?.addEventListener('click', async () => {
        // Элементы формы
        const nameInput = document.getElementById('newRtpName');
        const categorySelect = document.getElementById('newRtpCategory');
        const rankSelect = document.getElementById('newRtpRank');
        const postInput = document.getElementById('newRtpPost');
        const saveBtn = document.getElementById('saveNewRtpBtn');
        const cancelBtn = document.querySelector('#createRtpModal .btn-secondary[data-bs-dismiss="modal"]');
        const closeBtn = document.querySelector('#createRtpModal .btn-close');
        const spinner = document.getElementById('loadingSpinner');
        const editingRtpId = document.getElementById('editingRtpId').value;

        // Функция для управления состоянием загрузки
        const setLoadingState = (isLoading) => {
            saveBtn.disabled = isLoading;
            if (cancelBtn) cancelBtn.disabled = isLoading;
            if (closeBtn) closeBtn.disabled = isLoading;
            nameInput.disabled = isLoading;
            categorySelect.disabled = isLoading;
            rankSelect.disabled = isLoading;
            postInput.disabled = isLoading;
            spinner.style.display = isLoading ? 'block' : 'none';
        };

        // Сбор данных (до блокировки, чтобы значения уже были считаны)
        const name = nameInput.value.trim();
        const rtp_officer_category = categorySelect.value;
        const rank = rankSelect.value || ' ';
        const post = postInput.value.trim();

        if (!name || !rtp_officer_category || !post) {
            alert('Заполните все поля');
            return;
        }

        const newRtpData = { name, rtp_officer_category, rank, post };

        try {
            // Блокируем интерфейс и показываем спиннер
            setLoadingState(true);
            // await sleep(5000);
            // Отправка на сервер
            if (editingRtpId){
                await updateRtpOnServer(editingRtpId, newRtpData) 
            }else {
                const idSavedRtp = await saveRtpToServer(newRtpData);
                console.log('idSavedRtp', idSavedRtp);
            }
            loadRtpList()
            // Добавляем полученный объект в локальный массив
            // newRtpData['id'] = idSavedRtp['id'];
            // console.log(newRtpData);
            
            // window.rtpList.push(newRtpData);

            // Обновляем все селекты РТП
            refreshAllRtpSelects();

            // Закрываем модальное окно (Bootstrap 5)
            const modal = bootstrap.Modal.getInstance(document.getElementById('createRtpModal'));
            modal.hide();

            // Очищаем поля формы
            nameInput.value = '';
            categorySelect.value = '';
            rankSelect.value = '';
            postInput.value = '';
        } catch (error) {
            console.error('Ошибка:', error);
            alert('Не удалось сохранить РТП. Попробуйте снова.');
        } finally {
            // В любом случае разблокируем интерфейс (если окно уже закрыто, это не страшно)
            setLoadingState(false);
        }
    });


    // Обработчик на кнопку "Редактировать"
    document.getElementById('editRtpBtn').addEventListener('click', function() {
        const select = document.getElementById('rtpSelect');
        const selectedId = select.value;
        if (!selectedId) {
            alert('Выберите РТП для редактирования');
            return;
        }
        openEditRtpModal(selectedId);
    });

    // Обработчик на кнопку "Удалить"
    document.getElementById('deleteRtpBtn').addEventListener('click', deleteRtp);

    // Перехватываем открытие модального окна по кнопке "Создать нового РТП", чтобы сбросить форму
    document.querySelectorAll('[data-bs-target="#createRtpModal"]').forEach(button => {
        button.addEventListener('click', function() {
            // console.log("фыыыфы", document.getElementById('saveNewRtpBtn').textContent);
            resetRtpModalToCreate();
    });
});


});


// ================== Обновление всех селектов РТП на странице ==================
function refreshAllRtpSelects() {
    // 1. Обновляем select составителя документа
    let select = document.getElementById('docAuthorSelect');
    if (select){
        fillRtpSelect(select);
        toggleGenerateButton(); 
    }
    select = document.getElementById('rtpSelect');
    if (select){
        fillRtpSelect(select);
        // toggleGenerateButton();
    }
    containersWithRTP = document.querySelectorAll('#rtpContainerInParticipants .rtp-name');
    // console.log(containersWithRTP);
    containersWithRTP.forEach(container => {
        console.log(container);
        fillRtpSelect(container); });
    
    // if (select) fillRtpSelect(select);
}


// Массив званий (от мл.сержанта до полковника)
const rankOptions = [
    ' ', // для вольнонаемных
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


// Удаление РТП
async function deleteRtp() {
    const select = document.getElementById('rtpSelect');
    const selectedId = select.value;
    console.log(selectedId);
    
    if (!selectedId) {
        alert('Выберите РТП для удаления');
        return;
    }

    if (!confirm('Вы уверены, что хотите удалить этого руководителя?')) return;
    await deleteRtpOnServer(selectedId)
    loadRtpList()
            // Обновляем все селекты РТП
    refreshAllRtpSelects();

}



// Открытие модального окна для редактирования РТП
function openEditRtpModal(rtpId) {
    // const rtpList = JSON.parse(localStorage.getItem('rtpList') || '[]');
    const rtp = window.rtpList.find(r => r.id == rtpId);
    if (!rtp) return;
    console.log(rtp, rtpOfficerCategories);
    // rtpOfficerCategories.forEach(category => {})
    // Заполняем поля
    document.getElementById('newRtpName').value = rtp.name;
    setSelectByText('newRtpCategory', rtp.category);
    setSelectByText('newRtpRank', rtp.rank);
    setSelectByText('newRtpCategory', rtp.rtp_officer_category);
    document.getElementById('newRtpPost').value = rtp.post;
    document.getElementById('editingRtpId').value = rtp.id;

    // Меняем текст кнопки сохранения
    document.getElementById('saveNewRtpBtn').textContent = 'Обновить';
    
    // Показываем модальное окно
    const modal = new bootstrap.Modal(document.getElementById('createRtpModal'));
    modal.show();
}

// Сброс формы модального окна к состоянию "создание"

function buildEmptySelect(selectId){
    const select = document.getElementById(selectId)
    const option = document.createElement('option');
    option.selected = true;
    option.disabled = true;
    option.hidden = true;
    select.appendChild(option);
}


function resetRtpModalToCreate() {
    document.getElementById('newRtpName').value = '';
    buildEmptySelect('newRtpCategory');
     buildEmptySelect('newRtpRank');
    
    // document.getElementById('newRtpCategory').selectedIndex = 0;
    // document.getElementById('newRtpRank').selectedIndex = 0;
    document.getElementById('newRtpPost').value = '';
    document.getElementById('editingRtpId').value = '';
    document.getElementById('saveNewRtpBtn').textContent = 'Сохранить и добавить';
}

