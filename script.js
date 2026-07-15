const form = document.getElementById('leadForm');
const submitBtn = document.getElementById('submitBtn');
const formView = document.getElementById('formView');
const successView = document.getElementById('successView');
const againBtn = document.getElementById('againBtn');

if (!form || !submitBtn || !formView || !successView || !againBtn) {
  throw new Error('Required form elements were not found.');
}

injectStyles();
prepareSuccessActions();
prepareFieldErrors();

function injectStyles() {
  if (document.getElementById('luxury-form-styles')) return;

  const style = document.createElement('style');
  style.id = 'luxury-form-styles';
  style.textContent = `
    .field { position: relative; }
    .field-error {
      min-height: 16px;
      margin-top: 8px;
      font-size: 12px;
      color: #f4a7a7;
      letter-spacing: 0.01em;
    }
    .field.has-error input,
    .field.has-error select {
      border-color: #f4a7a7;
      box-shadow: 0 0 0 3px rgba(244, 167, 167, 0.14);
    }
    .field.has-success input,
    .field.has-success select {
      border-color: #7ec98b;
      box-shadow: 0 0 0 3px rgba(126, 201, 139, 0.12);
    }
    .btn-spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(23, 19, 12, 0.22);
      border-top-color: #17130c;
      border-radius: 50%;
      display: inline-block;
      animation: spin 0.8s linear infinite;
      margin-right: 8px;
    }
    .cta.is-loading {
      opacity: 0.95;
      cursor: wait;
    }
    .success-actions {
      display: flex;
      justify-content: center;
      gap: 10px;
      margin-top: 24px;
      flex-wrap: wrap;
    }
    .success-actions .again,
    .success-actions .success-close {
      padding: 11px 18px;
      border-radius: 10px;
      border: 1px solid #2c2720;
      background: transparent;
      color: #e7dfd0;
      font-family: inherit;
      font-size: 13px;
      cursor: pointer;
      transition: transform 0.2s ease, border-color 0.2s ease, color 0.2s ease;
    }
    .success-actions .again:hover,
    .success-actions .success-close:hover {
      transform: translateY(-1px);
      border-color: #c9a24b;
      color: #c9a24b;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}

function prepareFieldErrors() {
  document.querySelectorAll('.field').forEach((field) => {
    if (!field.querySelector('.field-error')) {
      const errorNode = document.createElement('p');
      errorNode.className = 'field-error';
      errorNode.setAttribute('aria-live', 'polite');
      field.appendChild(errorNode);
    }
  });
}

function prepareSuccessActions() {
  if (successView.querySelector('.success-actions')) return;

  const actions = document.createElement('div');
  actions.className = 'success-actions';

  againBtn.textContent = 'Submit Another Request';
  againBtn.classList.add('again');

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'success-close';
  closeBtn.textContent = 'Close';

  closeBtn.addEventListener('click', () => {
    resetFormUI();
    hideSuccessModal();
  });

  actions.appendChild(againBtn);
  actions.appendChild(closeBtn);
  successView.appendChild(actions);
}

function setFieldState(field, isValid, message) {
  const input = field.querySelector('input, select');
  const error = field.querySelector('.field-error');

  if (!input || !error) return;

  if (isValid) {
    field.classList.remove('has-error');
    field.classList.add('has-success');
    error.textContent = '';
    input.setAttribute('aria-invalid', 'false');
  } else {
    field.classList.remove('has-success');
    field.classList.add('has-error');
    error.textContent = message;
    input.setAttribute('aria-invalid', 'true');
  }
}

function validateName(value) {
  const trimmed = value.trim();
  if (!trimmed) return { valid: false, message: 'Please enter your full name.' };
  if (trimmed.length < 3) return { valid: false, message: 'Please enter at least 3 characters.' };
  return { valid: true, message: '' };
}

function validatePhone(value) {
  const trimmed = value.trim();
  const phoneRegex = /^[6-9]\d{9}$/;

  if (!trimmed) return { valid: false, message: 'Please enter your mobile number.' };
  if (!phoneRegex.test(trimmed)) return { valid: false, message: 'Please enter a valid mobile number.' };
  return { valid: true, message: '' };
}

function validateEmail(value) {
  const trimmed = value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!trimmed) return { valid: false, message: 'Please enter your email address.' };
  if (!emailRegex.test(trimmed)) return { valid: false, message: 'Please enter a valid email address.' };
  return { valid: true, message: '' };
}

function validateRequired(value, message) {
  const trimmed = value.trim();
  if (!trimmed) return { valid: false, message };
  return { valid: true, message: '' };
}

function validateForm() {
  const fields = {
    name: form.querySelector('[name="name"]'),
    mobile: form.querySelector('[name="mobile"]'),
    email: form.querySelector('[name="email"]'),
    budget: form.querySelector('[name="budget"]'),
    property: form.querySelector('[name="property"]'),
    location: form.querySelector('[name="location"]')
  };

  const nameField = fields.name.closest('.field');
  const phoneField = fields.mobile.closest('.field');
  const emailField = fields.email.closest('.field');
  const budgetField = fields.budget.closest('.field');
  const propertyField = fields.property.closest('.field');
  const locationField = fields.location.closest('.field');

  const nameResult = validateName(fields.name.value);
  const phoneResult = validatePhone(fields.mobile.value);
  const emailResult = validateEmail(fields.email.value);
  const budgetResult = validateRequired(fields.budget.value, 'Please select your budget.');
  const propertyResult = validateRequired(fields.property.value, 'Please select a property type.');
  const locationResult = validateRequired(fields.location.value, 'Please select your preferred location.');

  setFieldState(nameField, nameResult.valid, nameResult.message);
  setFieldState(phoneField, phoneResult.valid, phoneResult.message);
  setFieldState(emailField, emailResult.valid, emailResult.message);
  setFieldState(budgetField, budgetResult.valid, budgetResult.message);
  setFieldState(propertyField, propertyResult.valid, propertyResult.message);
  setFieldState(locationField, locationResult.valid, locationResult.message);

  const isValid = [nameResult, phoneResult, emailResult, budgetResult, propertyResult, locationResult].every((result) => result.valid);

  if (!isValid) {
    const firstInvalidField = [nameField, phoneField, emailField, budgetField, propertyField, locationField].find((field) => field.classList.contains('has-error'));
    if (firstInvalidField) {
      const invalidInput = firstInvalidField.querySelector('input, select');
      invalidInput?.focus();
    }
  }

  return isValid;
}

function resetFormUI() {
  form.reset();
  form.querySelectorAll('.field').forEach((field) => {
    field.classList.remove('has-error', 'has-success');
    const error = field.querySelector('.field-error');
    if (error) error.textContent = '';
  });
}

function showSuccessModal() {
  const successHeading = successView.querySelector('h2');
  const successMessage = successView.querySelector('p');

  if (successHeading) successHeading.textContent = 'Site Visit Request Received';
  if (successMessage) successMessage.innerHTML = 'Thank you for your enquiry.<br />Our property consultant will contact you shortly.';

  formView.style.display = 'none';
  successView.classList.add('show');
}

function hideSuccessModal() {
  successView.classList.remove('show');
  formView.style.display = 'block';
}

function setLoadingState(isLoading) {
  submitBtn.disabled = isLoading;
  submitBtn.classList.toggle('is-loading', isLoading);

  if (isLoading) {
    submitBtn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span><span>Submitting...</span>';
  } else {
    submitBtn.innerHTML = 'Book my free site visit &rarr;';
  }
}

function handleFormSubmission(formData) {
  // Backend integration will be connected here.
  return Promise.resolve(formData);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!validateForm()) return;

  const formData = {
    name: form.name.value.trim(),
    mobile: form.mobile.value.trim(),
    email: form.email.value.trim(),
    budget: form.budget.value,
    property: form.property.value,
    location: form.location.value.trim(),
    source: 'website_luxury_landing'
  };

  setLoadingState(true);

  await handleFormSubmission(formData);

  setTimeout(() => {
    setLoadingState(false);
    showSuccessModal();
  }, 2000);
});

form.addEventListener('input', (event) => {
  const field = event.target.closest('.field');
  if (!field) return;

  const name = event.target.name;
  let result = null;

  if (name === 'name') result = validateName(event.target.value);
  if (name === 'mobile') result = validatePhone(event.target.value);
  if (name === 'email') result = validateEmail(event.target.value);
  if (name === 'budget') result = validateRequired(event.target.value, 'Please select your budget.');
  if (name === 'property') result = validateRequired(event.target.value, 'Please select a property type.');
  if (name === 'location') result = validateRequired(event.target.value, 'Please select your preferred location.');

  if (result) {
    setFieldState(field, result.valid, result.message);
  }
});

form.addEventListener('change', (event) => {
  const field = event.target.closest('.field');
  if (!field) return;

  const name = event.target.name;
  let result = null;

  if (name === 'budget') result = validateRequired(event.target.value, 'Please select your budget.');
  if (name === 'property') result = validateRequired(event.target.value, 'Please select a property type.');
  if (name === 'location') result = validateRequired(event.target.value, 'Please select your preferred location.');

  if (result) {
    setFieldState(field, result.valid, result.message);
  }
});

form.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && event.target.tagName !== 'TEXTAREA') {
    event.preventDefault();
    form.requestSubmit();
  }
});

againBtn.addEventListener('click', () => {
  resetFormUI();
  hideSuccessModal();
});
