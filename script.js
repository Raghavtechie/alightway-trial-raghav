// Web app URL from google-apps-script/Code.gs
const SHEET_URL = '';

// Values that ads add to the page address, for example ?utm_source=facebook
const urlParams = new URLSearchParams(window.location.search);
const campaign = {
  utm_source: urlParams.get('utm_source') || '',
  utm_campaign: urlParams.get('utm_campaign') || '',
  utm_content: urlParams.get('utm_content') || '',
  fbclid: urlParams.get('fbclid') || '',
};

const form = document.querySelector('#enquiry-form');
const formMessage = document.querySelector('#form-message');
const submitButton = form.querySelector('button');

// People often type 98765 43210, so remove spaces and hyphens.
const cleanPhone = (value) => value.replace(/[\s-]/g, '');

// Each function returns an error message, or an empty string if the value is fine.
const checks = {
  name: (value) => (value.trim() === '' ? 'Please enter your name.' : ''),

  phone: (value) => {
    const digits = cleanPhone(value);
    if (digits === '') return 'Please enter your mobile number.';
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.';
    }
    return '';
  },

  budget: (value) => (value === '' ? 'Please choose a budget.' : ''),
};

function checkField(field) {
  const error = checks[field.name](field.value);
  document.querySelector(`#${field.name}-error`).textContent = error;
  field.setAttribute('aria-invalid', error !== '');
  return error === '';
}

const fields = [form.elements.name, form.elements.phone, form.elements.budget];

form.noValidate = true; // use our messages instead of the browser's pop-ups

for (const field of fields) {
  // Once a field is marked wrong, check it again as the visitor corrects it.
  field.addEventListener('input', () => {
    if (field.getAttribute('aria-invalid') === 'true') checkField(field);
  });
}

async function sendEnquiry() {
  const response = await fetch(SHEET_URL, {
    method: 'POST',
    body: new URLSearchParams({
      name: form.elements.name.value.trim(),
      phone: cleanPhone(form.elements.phone.value),
      budget: form.elements.budget.value,
      ...campaign,
    }),
  });
  const result = await response.json();
  if (!result.ok) throw new Error('The sheet did not accept the enquiry');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault(); // stops the page reloading with the phone number in the URL
  formMessage.textContent = '';

  const wrongFields = fields.filter((field) => !checkField(field));
  if (wrongFields.length > 0) {
    wrongFields[0].focus();
    return;
  }

  submitButton.disabled = true; // stops a double tap sending two enquiries
  formMessage.textContent = 'Sending...';
  try {
    await sendEnquiry();
    form.reset();
    formMessage.textContent = 'Thank you. We will call you soon.';
  } catch (error) {
    console.error(error);
    formMessage.textContent = 'Your enquiry could not be sent. Please try again.';
  } finally {
    submitButton.disabled = false;
  }
});
