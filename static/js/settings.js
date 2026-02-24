// ---------- Построение панели настроек ----------
function buildSettingsPanel() {
    const container = document.getElementById('settings-container');
    if (!container) return;
    container.innerHTML = ''; // очистка

    const fields = [
        // { id: 'sourceMsg', title: 'Источник сообщения', options: fullSourceMsgOptions, filterKey: 'sourceMsg' },
        { id: 'municipal', title: 'Муниципальные образования', options: fullMunicipalOptions, filterKey: 'municipal' },
        // { id: 'typeCity', title: 'Виды населенных пунктов', options: fullTypeCityOptions, filterKey: 'typeCity' },
        // { id: 'fireObj', title: 'Объекты пожара', options: fullFireObjOptions, filterKey: 'fireObj' },
        // { id: 'landCategory', title: 'Категории земель', options: fullLandCategoryOptions, filterKey: 'landCategory' },
        // { id: 'formOfOwnership', title: 'Формы собственности', options: fullFormOfOwnershipOptions, filterKey: 'formOfOwnership' },
        // { id: 'reason', title: 'Причины пожаров', options: fullReasonOptions, filterKey: 'reason' },
        { id: 'division', title: 'Подразделения гарнизона', options: fullDivisionOptions, filterKey: 'division' },
        { id: 'worker', title: 'Участники тушения', options: fullWorkerOptions, filterKey: 'worker' },
        { id: 'technic', title: 'Вид техники', options: fullTechnicOptions, filterKey: 'technic' },
        { id: 'barrel', title: 'Вид пожарного ствола', options: fullBarrelOptions, filterKey: 'barrel' },
        // { id: 'waterSupplyType', title: 'Вид источника ППВ', options: fullWaterSupplyTypeOptions, filterKey: 'waterSupplyType' },
        // { id: 'waterSupplyUsing', title: 'Способ использования водоисточника', options: fullWaterSupplyUsingOptions, filterKey: 'waterSupplyUsing' },
        // { id: 'gasi', title: 'Вид инструмента и оборудования (ГАСИ)', options: fullGasiOptions, filterKey: 'gasi' },
        // { id: 'contributingFactors', title: 'Условия, способствовавшие развитию пожара', options: fullContributingFactors, filterKey: 'contributingFactors' },
        { id: 'rtpOfficerCategories', title: 'Должности РТП', options: fullRtpOfficerCategories, filterKey: 'rtpOfficerCategories' },
    ];

    fields.forEach(field => {
        const fieldDiv = document.createElement('div');
        fieldDiv.className = 'mb-3';
        const title = document.createElement('h5');
        title.textContent = field.title;
        fieldDiv.appendChild(title);

        const listDiv = document.createElement('div');
        listDiv.className = 'border p-2';
        listDiv.style.maxHeight = '200px';
        listDiv.style.overflowY = 'auto';

        const filterSet = filters[field.filterKey] || [];

        field.options.forEach(opt => {
            const checkDiv = document.createElement('div');
            checkDiv.className = 'form-check';
            const checkbox = document.createElement('input');
            checkbox.className = 'form-check-input';
            checkbox.type = 'checkbox';
            checkbox.value = opt.name;
            checkbox.id = `filter_${field.id}_${opt.code}`;
            checkbox.checked = filterSet.includes(opt.name);
            checkbox.addEventListener('change', function(e) {
                const checked = e.target.checked;
                let currentSet = filters[field.filterKey] || [];
                if (checked) {
                    if (!currentSet.includes(opt.name)) {
                        currentSet.push(opt.name);
                    }
                } else {
                    currentSet = currentSet.filter(name => name !== opt.name);
                }
                filters[field.filterKey] = currentSet;
                saveFilters();
                // Применить фильтр к соответствующему массиву
                applyAllFilters();
                // Обновить селекты
                refreshAllSelects();
            });
            const label = document.createElement('label');
            label.className = 'form-check-label';
            label.htmlFor = `filter_${field.id}_${opt.code}`;
            label.textContent = opt.name;

            checkDiv.appendChild(checkbox);
            checkDiv.appendChild(label);
            listDiv.appendChild(checkDiv);
        });

        fieldDiv.appendChild(listDiv);
        container.appendChild(fieldDiv);
    });

    // Кнопка сброса
    const resetBtn = document.createElement('button');
    resetBtn.className = 'btn btn-warning mt-3';
    resetBtn.textContent = 'Сбросить все фильтры';
    resetBtn.addEventListener('click', function() {
        resetFilters();
        // Перестроить панель, чтобы чекбоксы обновились
        buildSettingsPanel();
    });
    container.appendChild(resetBtn);
}
