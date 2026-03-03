const fireObjCategories = {
    "7": "Жилые здания и постройки",
    "1": "Природные ландшафты и растительные горючие материалы",
    "2": "Сельскохозяйственные объекты",
    "3": "Промышленные здания, сооружения и установки",
    "4": "Складские здания и хранилища",
    "5": "Транспорт и транспортная инфраструктура",
    "6": "Общественные здания и учреждения",
    "8": "Торговые объекты",
    "9": "Объекты бытового обслуживания",
    "10": "Отходы, мусор, бесхозное имущество",
    "11": "Строительные и временные сооружения",
    "12": "Прочие объекты (обобщающие и неклассифицированные)"
};

// Функция для заполнения select с группировкой по категориям
function populateGroupedSelect(selectId, fireObjArray, categoriesObj, defaultValue, preserveValue = false) {
  const select = document.getElementById(selectId);
  if (!select) return;
console.log(fireObjArray);

  // Сохраняем текущее значение, если нужно
  const currentVal = preserveValue ? select.value : null;
  select.innerHTML = '';

  // Если defaultValue === null, создаём пустую первую опцию
  if (defaultValue === null) {
    const emptyOption = document.createElement('option');
    emptyOption.selected = true;
    emptyOption.disabled = true;
    emptyOption.hidden = true;
    select.appendChild(emptyOption);
  }

  // Группируем элементы по category_id
  const groups = {};
  fireObjArray.forEach(item => {
    const catId = item.category_id;
    if (!groups[catId]) {
      groups[catId] = [];
    }
    groups[catId].push(item);
  });

  // Получаем отсортированный список ID категорий (можно сохранить порядок из categories)
  const sortedCategoryIds = Object.keys(categoriesObj)
    .map(id => parseInt(id));// преобразуем в числа для сортировки
    // .sort((a, b) => a - b);  а нужно ли сортировать ??
    console.log(sortedCategoryIds);
    
    // Для каждой категории создаём optgroup
    sortedCategoryIds.forEach(catId => {
        const catIdStr = catId.toString();
        const categoryName = categoriesObj[catIdStr];
        // console.log(categoryName);
        if (!categoryName) return; // если категория не описана, пропускаем (на всякий случай)
        
        const items = groups[catId];
        if (!items || items.length === 0) return; // если нет элементов в категории, пропускаем
        
        const optgroup = document.createElement('optgroup');
        optgroup.label = categoryName;

        items.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt.code;
        option.text = opt.name;

        // Устанавливаем selected по условию
        if (preserveValue && currentVal && opt.code === currentVal) {
            option.selected = true;
        } else if (!preserveValue && opt.name === defaultValue) {
            option.selected = true;
        }

        optgroup.appendChild(option);
    });

    select.appendChild(optgroup);
  });

  // Если какие-то элементы имеют category_id, отсутствующий в categories, можно добавить их в группу "Прочее"
  // Но в предоставленных данных все ID присутствуют, поэтому этот шаг опционален.
}