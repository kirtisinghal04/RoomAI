// Checkout Functionality
function initCheckout() {
  // DOM Elements
  const progressSteps = document.querySelectorAll('.progress-step');
  const checkoutForms = document.querySelectorAll('.checkout-form');
  const continueToPaymentBtn = document.getElementById('continue-to-payment');
  const continueToReviewBtn = document.getElementById('continue-to-review');
  const backToShippingBtn = document.getElementById('back-to-shipping');
  const backToPaymentBtn = document.getElementById('back-to-payment');
  const placeOrderBtn = document.getElementById('place-order');
  const editShippingBtn = document.getElementById('edit-shipping');
  const editPaymentBtn = document.getElementById('edit-payment');
  const cancelOrderBtn = document.getElementById('cancel-order');
  const applyPromoBtn = document.getElementById('apply-promo');
  const promoCodeInput = document.getElementById('promo-code');
  const promoMessage = document.getElementById('promo-message');
  
  // Cart data (in a real app, this would come from your cart system)
  const cartItems = [
    {
      id: 'item-1',
      name: 'Modern Lounge Sofa',
      image: '../assets/images/product-1.jpg',
      price: 899,
      quantity: 1,
      options: {
        color: 'Gray',
        material: 'Fabric'
      }
    },
    {
      id: 'item-2',
      name: 'Coffee Table',
      image: '../assets/images/product-2.jpg',
      price: 250,
      quantity: 1,
      options: {
        color: 'Walnut',
        size: 'Large'
      }
    },
    {
      id: 'item-3',
      name: 'Accent Chair',
      image: '../assets/images/product-3.jpg',
      price: 350,
      quantity: 2,
      options: {
        color: 'Navy Blue'
      }
    }
  ];
  
  // Promo codes (in a real app, this would come from your backend)
  const validPromoCodes = {
    'WELCOME10': { discount: 0.1, type: 'percentage' },
    'FREESHIP': { discount: 0, type: 'free_shipping' },
    'ROOMAI25': { discount: 25, type: 'fixed' }
  };
  
  // Order totals
  let orderTotals = {
    subtotal: 0,
    shipping: 45,
    tax: 0,
    discount: 0,
    total: 0
  };
  
  // Current step
  let currentStep = 1;
  
  // Initialize checkout
  function init() {
    calculateTotals();
    renderCartItems();
    setupEventListeners();
    updateProgressSteps();
    showCurrentForm();
  }
  
  // Calculate order totals
  function calculateTotals() {
    // Calculate subtotal
    orderTotals.subtotal = cartItems.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
    
    // Calculate tax (simplified for demo)
    orderTotals.tax = orderTotals.subtotal * 0.08;
    
    // Calculate total
    orderTotals.total = orderTotals.subtotal + orderTotals.shipping + orderTotals.tax - orderTotals.discount;
    
    // Update UI
    updateOrderSummary();
  }
  
  // Render cart items
  function renderCartItems() {
    const summaryItemsContainer = document.getElementById('summary-items');
    const reviewItemsContainer = document.getElementById('review-items');
    
    // Clear existing items
    summaryItemsContainer.innerHTML = '';
    reviewItemsContainer.innerHTML = '';
    
    // Add items to summary
    cartItems.forEach(item => {
      const itemElement = document.createElement('div');
      itemElement.className = 'summary-item';
      itemElement.innerHTML = `
        <div class="summary-item-image">
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="summary-item-info">
          <div class="summary-item-name">${item.name}</div>
          <div class="summary-item-meta">${formatOptions(item.options)} • Qty: ${item.quantity}</div>
          <div class="summary-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
        </div>
      `;
      summaryItemsContainer.appendChild(itemElement);
    });
    
    // Add items to review
    cartItems.forEach(item => {
      const itemElement = document.createElement('div');
      itemElement.className = 'review-item';
      itemElement.innerHTML = `
        <div class="review-item-image">
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="review-item-info">
          <div class="review-item-name">${item.name}</div>
          <div class="review-item-meta">${formatOptions(item.options)} • Qty: ${item.quantity}</div>
        </div>
        <div class="review-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
      `;
      reviewItemsContainer.appendChild(itemElement);
    });
  }
  
  // Format product options
  function formatOptions(options) {
    return Object.entries(options).map(([key, value]) => {
      return `${key}: ${value}`;
    }).join(', ');
  }
  
  // Update order summary
  function updateOrderSummary() {
    document.getElementById('summary-subtotal').textContent = `$${orderTotals.subtotal.toFixed(2)}`;
    document.getElementById('summary-shipping').textContent = `$${orderTotals.shipping.toFixed(2)}`;
    document.getElementById('summary-tax').textContent = `$${orderTotals.tax.toFixed(2)}`;
    document.getElementById('summary-total').textContent = `$${orderTotals.total.toFixed(2)}`;
    
    // Update confirmation page
    document.getElementById('order-total').textContent = `$${orderTotals.total.toFixed(2)}`;
  }
  
  // Update progress steps
  function updateProgressSteps() {
    progressSteps.forEach((step, index) => {
      if (index < currentStep - 1) {
        step.classList.add('completed');
        step.classList.remove('active');
      } else if (index === currentStep - 1) {
        step.classList.add('active');
        step.classList.remove('completed');
      } else {
        step.classList.remove('active', 'completed');
      }
    });
  }
  
  // Show current form
  function showCurrentForm() {
    checkoutForms.forEach(form => {
      form.classList.remove('active');
      if (parseInt(form.dataset.step) === currentStep) {
        form.classList.add('active');
      }
    });
    
    // Update review details if on review step
    if (currentStep === 3) {
      updateReviewDetails();
    }
  }
  
  // Update review details
  function updateReviewDetails() {
    // Shipping details
    const shippingDetails = document.getElementById('review-shipping-details');
    shippingDetails.innerHTML = `
      <div class="review-details">
        ${document.getElementById('shipping-first-name').value} ${document.getElementById('shipping-last-name').value}<br>
        ${document.getElementById('shipping-address').value}<br>
        ${document.getElementById('shipping-city').value}, ${document.getElementById('shipping-state').value} ${document.getElementById('shipping-zip').value}<br>
        ${document.getElementById('shipping-country').value}<br>
        ${document.getElementById('shipping-phone').value}
      </div>
    `;
    
    // Payment details
    const paymentMethod = document.querySelector('input[name="payment-method"]:checked').value;
    const paymentDetails = document.getElementById('review-payment-details');
    
    if (paymentMethod === 'credit') {
      const cardNumber = document.getElementById('card-number').value;
      paymentDetails.innerHTML = `
        <div class="review-details">
          Credit Card ending in ${cardNumber.slice(-4)}<br>
          Expires ${document.getElementById('card-expiry').value}
        </div>
      `;
    } else {
      paymentDetails.innerHTML = `
        <div class="review-details">
          ${paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1)}
        </div>
      `;
    }
  }
  
  // Validate shipping form
  function validateShippingForm() {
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
      const field = document.getElementById(fieldId);
      if (!field.value.trim()) {
        alert(`Please fill in ${field.labels[0].textContent}`);
        field.focus();
        return false;
      }
    }
    
    return true;
  }
  
  // Validate payment form
  function validatePaymentForm() {
    const paymentMethod = document.querySelector('input[name="payment-method"]:checked').value;
    
    if (paymentMethod === 'credit') {
      const requiredFields = ['card-number', 'card-name', 'card-expiry', 'card-cvc'];
      
      for (const fieldId of requiredFields) {
        const field = document.getElementById(fieldId);
        if (!field.value.trim()) {
          alert(`Please fill in ${field.labels[0].textContent}`);
          field.focus();
          return false;
        }
      }
      
      // Simple card validation
      const cardNumber = document.getElementById('card-number').value.replace(/\s/g, '');
      if (!/^\d{16}$/.test(cardNumber)) {
        alert('Please enter a valid 16-digit card number');
        return false;
      }
    }
    
    return true;
  }
  
  // Apply promo code
  function applyPromoCode() {
    const code = promoCodeInput.value.trim().toUpperCase();
    
    if (!code) {
      promoMessage.textContent = 'Please enter a promo code';
      promoMessage.className = 'promo-message error';
      return;
    }
    
    if (validPromoCodes[code]) {
      const promo = validPromoCodes[code];
      
      if (promo.type === 'percentage') {
        orderTotals.discount = orderTotals.subtotal * promo.discount;
      } else if (promo.type === 'fixed') {
        orderTotals.discount = promo.discount;
      } else if (promo.type === 'free_shipping') {
        orderTotals.shipping = 0;
      }
      
      promoMessage.textContent = 'Promo code applied successfully!';
      promoMessage.className = 'promo-message success';
      calculateTotals();
    } else {
      promoMessage.textContent = 'Invalid promo code';
      promoMessage.className = 'promo-message error';
    }
  }
  
  // Place order
  function placeOrder() {
    // In a real app, this would submit to your backend
    showLoading();
    
    setTimeout(() => {
      // Generate order data
      const orderData = {
        id: 'ROOM-' + Date.now(),
        date: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        items: cartItems,
        shipping: {
          name: `${document.getElementById('shipping-first-name').value} ${document.getElementById('shipping-last-name').value}`,
          address: document.getElementById('shipping-address').value,
          city: document.getElementById('shipping-city').value,
          state: document.getElementById('shipping-state').value,
          zip: document.getElementById('shipping-zip').value,
          country: document.getElementById('shipping-country').value,
          phone: document.getElementById('shipping-phone').value,
          email: document.getElementById('shipping-email').value
        },
        payment: {
          method: document.querySelector('input[name="payment-method"]:checked').value,
          details: document.querySelector('input[name="payment-method"]:checked').value === 'credit' ? {
            last4: document.getElementById('card-number').value.slice(-4),
            expiry: document.getElementById('card-expiry').value
          } : null
        },
        totals: orderTotals
      };
      
      // Save order to localStorage (simulating backend)
      const orders = JSON.parse(localStorage.getItem('roomai-orders')) || [];
      orders.push(orderData);
      localStorage.setItem('roomai-orders', JSON.stringify(orders));
      
      // Clear cart (in a real app, this would be handled by your cart system)
      localStorage.removeItem('roomai-cart');
      
      // Update confirmation page
      document.getElementById('order-number').textContent = orderData.id;
      document.getElementById('order-date').textContent = orderData.date;
      document.getElementById('confirmation-email').textContent = orderData.shipping.email;
      // Hide loading and go to confirmation
        hideLoading();
        currentStep = 4;
        updateProgressSteps();
        showCurrentForm();
        }, 1500);
      }

        // Show loading state
        function showLoading() {
        document.getElementById('checkout-loading').classList.add('active');
        }

        // Hide loading state
        function hideLoading() {
        document.getElementById('checkout-loading').classList.remove('active');
        }

        // Setup event listeners
        function setupEventListeners() {
        // Continue to payment
        continueToPaymentBtn.addEventListener('click', () => {
        if (validateShippingForm()) {
        currentStep = 2;
        updateProgressSteps();
        showCurrentForm();
        }
        });
        // Continue to review
continueToReviewBtn.addEventListener('click', () => {
  if (validatePaymentForm()) {
    currentStep = 3;
    updateProgressSteps();
    showCurrentForm();
  }
});

// Back to shipping
backToShippingBtn.addEventListener('click', () => {
  currentStep = 1;
  updateProgressSteps();
  showCurrentForm();
});

// Back to payment
backToPaymentBtn.addEventListener('click', () => {
  currentStep = 2;
  updateProgressSteps();
  showCurrentForm();
});

// Place order
placeOrderBtn.addEventListener('click', placeOrder);

// Edit shipping
editShippingBtn.addEventListener('click', () => {
  currentStep = 1;
  updateProgressSteps();
  showCurrentForm();
});

// Edit payment
editPaymentBtn.addEventListener('click', () => {
  currentStep = 2;
  updateProgressSteps();
  showCurrentForm();
});

// Cancel order
cancelOrderBtn.addEventListener('click', () => {
  if (confirm('Are you sure you want to cancel your order?')) {
    window.location.href = '../index.html';
  }
});

// Apply promo code
applyPromoBtn.addEventListener('click', applyPromoCode);
promoCodeInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    applyPromoCode();
  }
});

// Payment method toggle
document.querySelectorAll('input[name="payment-method"]').forEach(radio => {
  radio.addEventListener('change', () => {
    document.querySelectorAll('.payment-method-content').forEach(content => {
      content.classList.remove('active');
    });
    
    const selectedContent = document.getElementById(`${radio.value}-payment-content`);
    if (selectedContent) {
      selectedContent.classList.add('active');
    }
  });
});

// Format card number
document.getElementById('card-number').addEventListener('input', (e) => {
  let value = e.target.value.replace(/\s/g, '');
  if (value.length > 16) {
    value = value.substring(0, 16);
  }
  
  // Add space every 4 digits
  value = value.replace(/(\d{4})/g, '$1 ').trim();
  e.target.value = value;
});

// Format card expiry
document.getElementById('card-expiry').addEventListener('input', (e) => {
  let value = e.target.value.replace(/\D/g, '');
  if (value.length > 4) {
    value = value.substring(0, 4);
  }
  
  // Add slash after 2 digits
  if (value.length > 2) {
    value = value.substring(0, 2) + '/' + value.substring(2);
  }
  e.target.value = value;
});
}

// Initialize the checkout
init();
}

// Initialize checkout when DOM is loaded
document.addEventListener('DOMContentLoaded', initCheckout);