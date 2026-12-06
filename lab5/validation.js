const destinationValues = [
    'Галактика Андромеда (M31)',
    'Галактика Треугольника (M33)',
    'Орбита Стрельца А*',
    'Квазар TON 618'
];

function validateField(name, value) {
    switch (name) {
        case 'callsign':
            if (!value.trim()) return 'Введите позывной: одних пробелов недостаточно.';
            if (value.trim().length > 50) return 'Позывной должен содержать не более 50 символов.';
            return '';
        case 'email':
            if (!value.trim()) return 'Введите электронную почту.';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
                return 'Укажите адрес в формате pilot@cosmos.ru.';
            }
            return '';
        case 'accessCode':
            if (!value.trim()) return 'Введите код доступа: одних пробелов недостаточно.';
            if (value.length < 6) return 'Код доступа должен содержать минимум 6 символов.';
            return '';
        case 'destination':
            return destinationValues.includes(value) ? '' : 'Выберите целевой сектор из списка.';
        case 'consent':
            return value === true ? '' : 'Для отправки заявки необходимо ваше согласие.';
        default:
            return 'Неизвестное поле формы.';
    }
}
