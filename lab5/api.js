const API_BASE_URL = 'http://127.0.0.1:8000';
const REQUEST_TIMEOUT_MS = 10000;

async function requestJson(endpoint, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            signal: controller.signal,
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error(`Сервер вернул ошибку HTTP ${response.status}.`);
        }

        try {
            return await response.json();
        } catch (error) {
            if (error.name === 'AbortError') {
                throw error;
            }
            throw new Error('Сервер вернул некорректный JSON.');
        }
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('Сервер не ответил за 10 секунд. Повторите попытку.');
        }
        if (error instanceof TypeError) {
            throw new Error('Не удалось связаться с сервером. Проверьте, что запущен npm start.');
        }
        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
}
