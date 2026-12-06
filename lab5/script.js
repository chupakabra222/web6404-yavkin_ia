class ExpeditionRequest {
    constructor(callsign, email, accessCode, destination, consent) {
        this.callsign = callsign;
        this.email = email;
        this.accessCode = accessCode;
        this.destination = destination;
        this.consent = consent;
        this.submittedAt = new Date().toLocaleString('ru-RU');
    }

    printToConsole() {
        const maskedCode = '*'.repeat(this.accessCode.length);
        const consentText = this.consent ? 'Да' : 'Нет';
        const output = [
            '=== Заявка в космическую экспедицию ===',
            `Позывной (логин): ${this.callsign}`,
            `Электронная почта: ${this.email}`,
            `Код доступа: ${maskedCode}`,
            `Целевой сектор: ${this.destination}`,
            `Согласие на обработку данных: ${consentText}`,
            `Время отправки: ${this.submittedAt}`,
            '======================================='
        ].join('\n');

        console.log(output);
    }
}

const formElement = document.getElementById('expedition-form');
const statusElement = document.getElementById('form-status');
const submitButton = formElement.querySelector('button[type="submit"]');
const fields = Array.from(formElement.querySelectorAll('input, select'));
const initialHints = new Map(fields.map((field) => [
    field.name,
    document.getElementById(field.getAttribute('aria-describedby')).textContent
]));
let isSubmitting = false;

function fieldValue(field) {
    return field.type === 'checkbox' ? field.checked : field.value;
}

function showFieldValidation(field) {
    const error = validateField(field.name, fieldValue(field));
    const hint = document.getElementById(field.getAttribute('aria-describedby'));
    field.setAttribute('aria-invalid', String(Boolean(error)));
    field.classList.toggle('form__input_state_error', Boolean(error));
    hint.classList.toggle('form__hint_state_error', Boolean(error));
    hint.classList.toggle('form__hint_state_success', !error);
    hint.textContent = error || (field.type === 'checkbox' ? 'Согласие подтверждено.' : 'Поле заполнено корректно.');
    return !error;
}

function showFormStatus(message, isError = false) {
    statusElement.textContent = message;
    statusElement.classList.add('form__status_visible');
    statusElement.classList.toggle('form__status_state_error', isError);
}

function resetHints() {
    fields.forEach((field) => {
        const hint = document.getElementById(field.getAttribute('aria-describedby'));
        field.removeAttribute('aria-invalid');
        field.classList.remove('form__input_state_error');
        hint.classList.remove('form__hint_state_error', 'form__hint_state_success');
        hint.textContent = initialHints.get(field.name);
    });
}

// Подсказки обновляются при вводе текста, выборе сектора и переключении согласия.
fields.forEach((field) => {
    field.addEventListener('input', () => showFieldValidation(field));
    field.addEventListener('change', () => showFieldValidation(field));
    field.addEventListener('blur', () => showFieldValidation(field));
});

formElement.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const invalidFields = fields.filter((field) => !showFieldValidation(field));
    if (invalidFields.length > 0) {
        showFormStatus('Исправьте отмеченные поля перед отправкой.', true);
        invalidFields[0].focus();
        return;
    }

    const request = new ExpeditionRequest(
        formElement.elements.callsign.value.trim(),
        formElement.elements.email.value.trim(),
        formElement.elements.accessCode.value,
        formElement.elements.destination.value,
        formElement.elements.consent.checked
    );
    request.printToConsole();

    isSubmitting = true;
    submitButton.disabled = true;
    submitButton.textContent = 'Отправка…';
    fields.forEach((field) => { field.disabled = true; });
    formElement.setAttribute('aria-busy', 'true');
    showFormStatus('Отправляем заявку на сервер…');

    try {
        const result = await requestJson('/expeditions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(request)
        });
        if (result === null || result.success !== true || typeof result.message !== 'string') {
            throw new Error('Сервер не подтвердил отправку заявки.');
        }
        showFormStatus(result.message);
        formElement.reset();
        resetHints();
    } catch (error) {
        // При ошибке введённые данные сохраняются для повторной отправки.
        showFormStatus(error.message, true);
    } finally {
        isSubmitting = false;
        submitButton.disabled = false;
        submitButton.textContent = 'Отправить данные на сервер';
        fields.forEach((field) => { field.disabled = false; });
        formElement.removeAttribute('aria-busy');
    }
});
