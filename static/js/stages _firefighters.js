// Словарь предусмотренных сил и средств по рангам пожара
// Ключи должны соответствовать значениям в select range_fire
const rankPlannedValues = {
    '1': { tech: 2, personnel: 10 },
    '2': { tech: 4, personnel: 20 },
    '3': { tech: 6, personnel: 30 },
    '4': { tech: 8, personnel: 40 },
    '5': { tech: 10, personnel: 50 },
    // добавьте остальные ранги по необходимости
};

// Получить ссылки на поля
const rangeFireSelect = document.getElementById('range_fire_default');
const plannedTech = document.getElementById('planned_tech');
const plannedPersonnel = document.getElementById('planned_personnel');

// Функция обновления полей на основе выбранного ранга
function updatePlannedByRank() {
    const selectedRank = rangeFireSelect.value;
    if (selectedRank && rankPlannedValues[selectedRank]) {
        // Устанавливаем значения из словаря, если поля не были изменены пользователем?
        // Но по условию они должны заполняться автоматически, но потом могут быть изменены.
        // Значит, просто подставляем значения при смене ранга.
        plannedTech.value = rankPlannedValues[selectedRank].tech;
        plannedPersonnel.value = rankPlannedValues[selectedRank].personnel;
    } else {
        // Если ранг не выбран или нет в словаре, можно очистить или оставить предыдущие
        // plannedTech.value = '';
        // plannedPersonnel.value = '';
        // Решите сами: можно не очищать, чтобы не сбрасывать ручной ввод
    }
}

// Вешаем обработчик на изменение ранга
if (rangeFireSelect) {
    rangeFireSelect.addEventListener('change', updatePlannedByRank);
}

// Также можно вызвать один раз при загрузке, если уже выбран какой-то ранг
document.addEventListener('DOMContentLoaded', () => {
    if (rangeFireSelect && rangeFireSelect.value) {
        updatePlannedByRank();
    }
});