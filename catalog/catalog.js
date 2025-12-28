// Catalog Functionality
function initCatalog() {
  // DOM Elements
  const filterToggle = document.getElementById('filter-toggle');
  const filtersSidebar = document.querySelector('.filters-sidebar');
  const applyFiltersBtn = document.getElementById('apply-filters');
  const resetFiltersBtn = document.getElementById('reset-filters');
  const priceRange = document.getElementById('price-range');
  const colorOptions = document.querySelectorAll('.color-option');
  const productItems = document.querySelectorAll('.product-item');
  const wishlistBtns = document.querySelectorAll('.wishlist-btn');
  const addToCartBtns = document.querySelectorAll('.add-to-cart');
  const arPreviewBtns = document.querySelectorAll('.ar-preview-btn');

  // Toggle filters sidebar on mobile
  filterToggle.addEventListener('click', function() {
    filtersSidebar.classList.toggle('active');
  });

  // Apply filters
  applyFiltersBtn.addEventListener('click', function() {
    const selectedCategories = Array.from(document.querySelectorAll('.filter-list input[type="checkbox"]:checked'))
      .map(checkbox => checkbox.id.replace('cat-', ''));
    
    const selectedStyles = Array.from(document.querySelectorAll('.filter-list input[type="checkbox"]:checked'))
      .map(checkbox => checkbox.id.replace('style-', ''));
    
    const maxPrice = parseInt(priceRange.value);
    const selectedColors = Array.from(document.querySelectorAll('.color-option.active'))
      .map(option => option.dataset.color);

    // Filter products
    productItems.forEach(item => {
      const category = item.dataset.category;
      const style = item.dataset.style;
      const price = parseInt(item.dataset.price);
      const colors = item.dataset.colors.split(',');

      // Check if product matches filters
      const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(category);
      const styleMatch = selectedStyles.length === 0 || selectedStyles.includes(style);
      const priceMatch = price <= maxPrice;
      const colorMatch = selectedColors.length === 0 || 
        selectedColors.some(color => colors.includes(color));

      // Show/hide based on matches
      if (categoryMatch && styleMatch && priceMatch && colorMatch) {
        item.style.display = 'block';
      } else {
        item.style.display = 'none';
      }
    });

    // Close sidebar on mobile
    filtersSidebar.classList.remove('active');
    
    // Show notification
    showNotification('Filters applied successfully', 'success');
  });

  // Reset filters
  resetFiltersBtn.addEventListener('click', function() {
    // Reset checkboxes
    document.querySelectorAll('.filter-list input[type="checkbox"]').forEach(checkbox => {
      checkbox.checked = true;
    });
    
    // Reset price range
    priceRange.value = priceRange.max;
    
    // Reset color filters
    colorOptions.forEach(option => {
      option.classList.remove('active');
    });
    
    // Show all products
    productItems.forEach(item => {
      item.style.display = 'block';
    });
    
    // Show notification
    showNotification('Filters reset', 'success');
  });

  // Color filter selection
  colorOptions.forEach(option => {
    option.addEventListener('click', function() {
      this.classList.toggle('active');
    });
  });

  // Wishlist functionality
  wishlistBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      this.classList.toggle('active');
      
      const isActive = this.classList.contains('active');
      const productName = this.closest('.product-item').querySelector('h3').textContent;
      
      if (isActive) {
        showNotification(`${productName} added to wishlist`, 'success');
      } else {
        showNotification(`${productName} removed from wishlist`, 'warning');
      }
    });
  });

  // Add to cart functionality
  addToCartBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      const productItem = this.closest('.product-item');
      const productName = productItem.querySelector('h3').textContent;
      const productPrice = productItem.querySelector('.product-price').textContent;
      
      // In a real app, this would add to cart
      showNotification(`${productName} (${productPrice}) added to cart`, 'success');
      
      // Update cart count
      updateCartCount(1);
    });
  });

  // AR Preview functionality
  arPreviewBtns.forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      const productItem = this.closest('.product-item');
      const productName = productItem.querySelector('h3').textContent;
      
      // In a real app, this would launch AR view with the selected product
      showNotification(`Launching AR preview for ${productName}`, 'success');
      
      // Simulate redirect to AR page
      setTimeout(() => {
        window.location.href = '../ar/';
      }, 1000);
    });
  });

  // Update cart count
  function updateCartCount(quantityChange) {
    const cartCount = document.getElementById('cartCount');
    let currentCount = parseInt(cartCount.textContent) || 0;
    cartCount.textContent = currentCount + quantityChange;
    
    // Animation
    cartCount.classList.add('bounce');
    setTimeout(() => {
      cartCount.classList.remove('bounce');
    }, 500);
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', initCatalog);