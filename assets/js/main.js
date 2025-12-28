import {
  formatOptions,
  validateShippingForm,
  validatePaymentForm,
  formatCardNumber,
  formatCardExpiry
} from './utils.js';

// Checkout Functionality
class Checkout {
  constructor() {
    // DOM Elements
    this.progressSteps = document.querySelectorAll('.progress-step');
    this.checkoutForms = document.querySelectorAll('.checkout-form');
    this.continueToPaymentBtn = document.getElementById('continue-to-payment');
    this.continueToReviewBtn = document.getElementById('continue-to-review');
    this.backToShippingBtn = document.getElementById('back-to-shipping');
    this.backToPaymentBtn = document.getElementById('back-to-payment');
    this.placeOrderBtn = document.getElementById('place-order');
    this.editShippingBtn = document.getElementById('edit-shipping');
    this.editPaymentBtn = document.getElementById('edit-payment');
    this.cancelOrderBtn = document.getElementById('cancel-order');
    this.applyPromoBtn = document.getElementById('apply-promo');
    this.promoCodeInput = document.getElementById('promo-code');
    this.promoMessage = document.getElementById('promo-message');

    // Cart data
    this.cartItems = [
      {
        id: 'item-1',
        name: 'Modern Lounge Sofa',
        image: '../assets/images/product-1.jpg',
        price: 899,
        quantity: 1,
        options: { color: 'Gray', material: 'Fabric' }
      },
      {
        id: 'item-2',
        name: 'Coffee Table',
        image: '../assets/images/product-2.jpg',
        price: 250,
        quantity: 1,
        options: { color: 'Walnut', size: 'Large' }
      },
      {
        id: 'item-3',
        name: 'Accent Chair',
        image: '../assets/images/product-3.jpg',
        price: 350,
        quantity: 2,
        options: { color: 'Navy Blue' }
      }
    ];

    // Promo codes
    this.validPromoCodes = {
      'WELCOME10': { discount: 0.1, type: 'percentage' },
      'FREESHIP': { discount: 0, type: 'free_shipping' },
      'ROOMAI25': { discount: 25, type: 'fixed' }
    };

    // Order totals
    this.orderTotals = {
      subtotal: 0,
      shipping: 45,
      tax: 0,
      discount: 0,
      total: 0
    };

    // Current step
    this.currentStep = 1;

    // Initialize
    this.init();
  }

  init() {
    this.calculateTotals();
    this.renderCartItems();
    this.setupEventListeners();
    this.updateProgressSteps();
    this.showCurrentForm();
  }

  calculateTotals() {
    this.orderTotals.subtotal = this.cartItems.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
    
    this.orderTotals.tax = this.orderTotals.subtotal * 0.08;
    this.orderTotals.total = this.orderTotals.subtotal + this.orderTotals.shipping + this.orderTotals.tax - this.orderTotals.discount;
    
    this.updateOrderSummary();
  }

  renderCartItems() {
    const summaryItemsContainer = document.getElementById('summary-items');
    const reviewItemsContainer = document.getElementById('review-items');
    
    summaryItemsContainer.innerHTML = '';
    reviewItemsContainer.innerHTML = '';
    
    this.cartItems.forEach(item => {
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
      
      const reviewItemElement = document.createElement('div');
      reviewItemElement.className = 'review-item';
      reviewItemElement.innerHTML = `
        <div class="review-item-image">
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="review-item-info">
          <div class="review-item-name">${item.name}</div>
          <div class="review-item-meta">${formatOptions(item.options)} • Qty: ${item.quantity}</div>
        </div>
        <div class="review-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
      `;
      reviewItemsContainer.appendChild(reviewItemElement);
    });
  }

  updateOrderSummary() {
    document.getElementById('summary-subtotal').textContent = `$${this.orderTotals.subtotal.toFixed(2)}`;
    document.getElementById('summary-shipping').textContent = `$${this.orderTotals.shipping.toFixed(2)}`;
    document.getElementById('summary-tax').textContent = `$${this.orderTotals.tax.toFixed(2)}`;
    document.getElementById('summary-total').textContent = `$${this.orderTotals.total.toFixed(2)}`;
    document.getElementById('order-total').textContent = `$${this.orderTotals.total.toFixed(2)}`;
  }

  updateProgressSteps() {
    this.progressSteps.forEach((step, index) => {
      if (index < this.currentStep - 1) {
        step.classList.add('completed');
        step.classList.remove('active');
      } else if (index === this.currentStep - 1) {
        step.classList.add('active');
        step.classList.remove('completed');
      } else {
        step.classList.remove('active', 'completed');
      }
    });
  }

  showCurrentForm() {
    this.checkoutForms.forEach(form => {
      form.classList.remove('active');
      if (parseInt(form.dataset.step) === this.currentStep) {
        form.classList.add('active');
      }
    });
    
    if (this.currentStep === 3) {
      this.updateReviewDetails();
    }
  }

  updateReviewDetails() {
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

  applyPromoCode() {
    const code = this.promoCodeInput.value.trim().toUpperCase();
    
    if (!code) {
      this.promoMessage.textContent = 'Please enter a promo code';
      this.promoMessage.className = 'promo-message error';
      return;
    }
    
    if (this.validPromoCodes[code]) {
      const promo = this.validPromoCodes[code];
      
      if (promo.type === 'percentage') {
        this.orderTotals.discount = this.orderTotals.subtotal * promo.discount;
      } else if (promo.type === 'fixed') {
        this.orderTotals.discount = promo.discount;
      } else if (promo.type === 'free_shipping') {
        this.orderTotals.shipping = 0;
      }
      
      this.promoMessage.textContent = 'Promo code applied successfully!';
      this.promoMessage.className = 'promo-message success';
      this.calculateTotals();
    } else {
      this.promoMessage.textContent = 'Invalid promo code';
      this.promoMessage.className = 'promo-message error';
    }
  }

  placeOrder() {
    this.showLoading();
    
    setTimeout(() => {
      const orderData = {
        id: 'ROOM-' + Date.now(),
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        items: this.cartItems,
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
        totals: this.orderTotals
      };
      
      const orders = JSON.parse(localStorage.getItem('roomai-orders')) || [];
      orders.push(orderData);
      localStorage.setItem('roomai-orders', JSON.stringify(orders));
      localStorage.removeItem('roomai-cart');
      
      document.getElementById('order-number').textContent = orderData.id;
      document.getElementById('order-date').textContent = orderData.date;
      document.getElementById('confirmation-email').textContent = orderData.shipping.email;
      
      this.hideLoading();
      this.currentStep = 4;
      this.updateProgressSteps();
      this.showCurrentForm();
    }, 1500);
  }

  showLoading() {
    document.getElementById('checkout-loading').classList.add('active');
  }

  hideLoading() {
    document.getElementById('checkout-loading').classList.remove('active');
  }

  setupEventListeners() {
    this.continueToPaymentBtn.addEventListener('click', () => {
      if (validateShippingForm(document.querySelector('.checkout-form[data-step="1"]'))) {
        this.currentStep = 2;
        this.updateProgressSteps();
        this.showCurrentForm();
      }
    });
    
    this.continueToReviewBtn.addEventListener('click', () => {
      if (validatePaymentForm(document.querySelector('.checkout-form[data-step="2"]'))) {
        this.currentStep = 3;
        this.updateProgressSteps();
        this.showCurrentForm();
      }
    });
    
    this.backToShippingBtn.addEventListener('click', () => {
      this.currentStep = 1;
      this.updateProgressSteps();
      this.showCurrentForm();
    });
    
    this.backToPaymentBtn.addEventListener('click', () => {
      this.currentStep = 2;
      this.updateProgressSteps();
      this.showCurrentForm();
    });
    
    this.placeOrderBtn.addEventListener('click', () => this.placeOrder());
    this.editShippingBtn.addEventListener('click', () => {
      this.currentStep = 1;
      this.updateProgressSteps();
      this.showCurrentForm();
    });
    
    this.editPaymentBtn.addEventListener('click', () => {
      this.currentStep = 2;
      this.updateProgressSteps();
      this.showCurrentForm();
    });
    
    this.cancelOrderBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to cancel your order?')) {
        window.location.href = '../index.html';
      }
    });
    
    this.applyPromoBtn.addEventListener('click', () => this.applyPromoCode());
    this.promoCodeInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.applyPromoCode();
    });
    
    document.querySelectorAll('input[name="payment-method"]').forEach(radio => {
      radio.addEventListener('change', () => {
        document.querySelectorAll('.payment-method-content').forEach(content => {
          content.classList.remove('active');
        });
        
        const selectedContent = document.getElementById(`${radio.value}-payment-content`);
        if (selectedContent) selectedContent.classList.add('active');
      });
    });
    
    document.getElementById('card-number').addEventListener('input', (e) => {
      e.target.value = formatCardNumber(e.target.value);
    });
    
    document.getElementById('card-expiry').addEventListener('input', (e) => {
      e.target.value = formatCardExpiry(e.target.value);
    });
  }
}

// Initialize checkout when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new Checkout();
});