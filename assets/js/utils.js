// Utility functions that can be reused across the application

/**
 * Formats product options into a readable string
 * @param {Object} options - Product options object
 * @returns {string} Formatted options string
 */
export function formatOptions(options) {
  return Object.entries(options)
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ');
}

/**
 * Validates a shipping form
 * @param {HTMLElement} form - The shipping form element
 * @returns {boolean} True if form is valid, false otherwise
 */
export function validateShippingForm(form) {
  const requiredFields = [
    'shipping-email',
    'shipping-first-name',
    'shipping-last-name',
    'shipping-address',
    'shipping-city',
    'shipping-country',
    'shipping-state',
    'shipping-zip',
    'shipping-phone'
  ];

  for (const fieldId of requiredFields) {
    const field = form.querySelector(`#${fieldId}`);
    if (!field?.value.trim()) {
      alert(`Please fill in ${field.labels[0].textContent}`);
      field?.focus();
      return false;
    }
  }
  return true;
}

/**
 * Validates a payment form
 * @param {HTMLElement} form - The payment form element
 * @returns {boolean} True if form is valid, false otherwise
 */
export function validatePaymentForm(form) {
  const paymentMethod = form.querySelector('input[name="payment-method"]:checked')?.value;

  if (paymentMethod === 'credit') {
    const requiredFields = ['card-number', 'card-name', 'card-expiry', 'card-cvc'];
    
    for (const fieldId of requiredFields) {
      const field = form.querySelector(`#${fieldId}`);
      if (!field?.value.trim()) {
        alert(`Please fill in ${field.labels[0].textContent}`);
        field?.focus();
        return false;
      }
    }

    // Simple card validation
    const cardNumber = form.querySelector('#card-number').value.replace(/\s/g, '');
    if (!/^\d{16}$/.test(cardNumber)) {
      alert('Please enter a valid 16-digit card number');
      return false;
    }
  }

  return true;
}

/**
 * Formats a credit card number with spaces
 * @param {string} value - Raw card number input
 * @returns {string} Formatted card number
 */
export function formatCardNumber(value) {
  let formatted = value.replace(/\s/g, '');
  if (formatted.length > 16) {
    formatted = formatted.substring(0, 16);
  }
  return formatted.replace(/(\d{4})/g, '$1 ').trim();
}

/**
 * Formats a card expiry date
 * @param {string} value - Raw expiry date input
 * @returns {string} Formatted expiry date
 */
export function formatCardExpiry(value) {
  let formatted = value.replace(/\D/g, '');
  if (formatted.length > 4) {
    formatted = formatted.substring(0, 4);
  }
  if (formatted.length > 2) {
    formatted = formatted.substring(0, 2) + '/' + formatted.substring(2);
  }
  return formatted;
}