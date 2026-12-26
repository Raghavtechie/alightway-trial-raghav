const form = document.querySelector('#enquiry-form');
const formMessage = document.querySelector('#form-message');

form.addEventListener('submit', (event) => {
  event.preventDefault(); // stops the page reloading with the phone number in the URL
  formMessage.textContent = 'This form is not connected yet. Nothing was sent.';
});
