const REFRESH_INTERVAL_MS = 5 * 60 * 1000;
const galaxiesBody = document.getElementById('galaxies-body');
const galaxiesTable = document.getElementById('galaxies-table');
const galaxiesStatus = document.getElementById('galaxies-status');
const refreshButton = document.getElementById('refresh-galaxies');
let isLoading = false;
let hasLoadedData = false;

function validateGalaxies(result) {
    if (result === null || !Array.isArray(result.data) || !result.data.every((galaxy) => (
        galaxy !== null && typeof galaxy === 'object' &&
        typeof galaxy.name === 'string' && galaxy.name.trim() !== '' &&
        typeof galaxy.type === 'string' && galaxy.type.trim() !== '' &&
        Number.isFinite(galaxy.distance) && galaxy.distance >= 0
    ))) {
        throw new Error('Сервер вернул данные галактик в неверном формате.');
    }
    return result.data;
}

function showTableMessage(message) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.className = 'table__cell table__cell_align_center';
    cell.colSpan = 3;
    cell.textContent = message;
    row.append(cell);
    galaxiesBody.replaceChildren(row);
}

function renderGalaxies(galaxies) {
    if (galaxies.length === 0) {
        showTableMessage('На сервере пока нет галактик.');
        return;
    }

    const fragment = document.createDocumentFragment();
    galaxies.forEach((galaxy) => {
        const row = document.createElement('tr');
        const values = [
            galaxy.name,
            galaxy.type,
            galaxy.distance === 0 ? '0 (Наш дом)' : galaxy.distance.toLocaleString('ru-RU')
        ];
        const alignments = ['left', 'center', 'right'];
        values.forEach((value, index) => {
            const cell = document.createElement('td');
            cell.className = `table__cell table__cell_align_${alignments[index]}`;
            // Данные сервера выводим как текст, а не как HTML.
            cell.textContent = value;
            row.append(cell);
        });
        fragment.append(row);
    });
    galaxiesBody.replaceChildren(fragment);
}

async function loadGalaxies() {
    // Ручное обновление и таймер не запускают параллельные запросы.
    if (isLoading) return;
    isLoading = true;
    refreshButton.disabled = true;
    galaxiesTable.setAttribute('aria-busy', 'true');
    galaxiesStatus.classList.remove('data-status_state_error');
    galaxiesStatus.textContent = 'Загружаем данные галактик…';

    try {
        const result = await requestJson('/galaxies');
        const galaxies = validateGalaxies(result);
        renderGalaxies(galaxies);
        hasLoadedData = true;
        galaxiesStatus.textContent = `Данные обновлены: ${new Date().toLocaleString('ru-RU')}. Следующее автоматическое обновление — через 5 минут.`;
    } catch (error) {
        galaxiesStatus.classList.add('data-status_state_error');
        galaxiesStatus.textContent = `${error.message} ${hasLoadedData ? 'Показаны последние успешно загруженные данные.' : 'Нажмите «Обновить таблицу», чтобы повторить попытку.'}`;
        if (!hasLoadedData) showTableMessage('Не удалось загрузить данные.');
    } finally {
        isLoading = false;
        refreshButton.disabled = false;
        galaxiesTable.removeAttribute('aria-busy');
    }
}

refreshButton.addEventListener('click', loadGalaxies);

// Новый запрос планируется после завершения предыдущего, в том числе после ошибки.
async function refreshPeriodically() {
    await loadGalaxies();
    setTimeout(refreshPeriodically, REFRESH_INTERVAL_MS);
}

refreshPeriodically();
