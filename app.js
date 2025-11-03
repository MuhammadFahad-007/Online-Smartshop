let products = [];
let cart = [];
let balance = 1000;
let appliedCoupon = null;

// DOM Elements
const productsContainer = document.getElementById('productsContainer');
const cartModal = document.getElementById('cartModal');
const cartBtn = document.getElementById('cartBtn');
const closeCart = document.getElementById('closeCart');
const cartCount = document.getElementById('cartCount');
const balanceEl = document.getElementById('balance');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');

// Fetch Products from API
async function fetchProducts() {
  try {
    const response = await fetch('https://fakestoreapi.com/products');
    products = await response.json();
    
    // Get unique categories
    const categories = [...new Set(products.map(p => p.category))];
    categories.forEach(category => {
      const option = document.createElement('option');
      option.value = category;
      option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
      categoryFilter.appendChild(option);
    });
    
    displayProducts(products);
  } catch (error) {
    productsContainer.innerHTML = '<p class="text-red-500 text-center col-span-full">Error loading products. Please try again.</p>';
  }
}

// Display Products
function displayProducts(productsToShow) {
  productsContainer.innerHTML = '';
  
  productsToShow.forEach(product => {
    const productCard = document.createElement('div');
    productCard.className = 'bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow';
    productCard.innerHTML = `
      <img src="${product.image}" alt="${product.title}" class="w-full h-48 object-contain p-4">
      <div class="p-4">
        <h3 class="font-semibold text-lg mb-2 line-clamp-2">${product.title}</h3>
        <div class="flex items-center mb-2">
          <span class="text-yellow-500">★</span>
          <span class="text-sm text-gray-600 ml-1">${product.rating.rate} (${product.rating.count})</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-2xl font-bold text-teal-600">BDT${product.price}</span>
          <button onclick="addToCart(${product.id})" class="bg-gradient-to-r from-teal-500 to-amber-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90">
            Add to Cart
          </button>
        </div>
      </div>
    `;
    productsContainer.appendChild(productCard);
  });
}

// Add to Cart
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  
  updateCart();
  alert('Product added to cart!');
}

// Update Cart
function updateCart() {
  cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  updateCartDisplay();
}

// Update Cart Display
function updateCartDisplay() {
  const cartItems = document.getElementById('cartItems');
  
  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="text-gray-500 text-center py-8">Your cart is empty</p>';
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="flex items-center gap-4 border-b pb-4">
        <img src="${item.image}" alt="${item.title}" class="w-20 h-20 object-contain">
        <div class="flex-1">
          <h4 class="font-semibold">${item.title}</h4>
          <p class="text-teal-600 font-bold">BDT${item.price}</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="decreaseQuantity(${item.id})" class="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300">-</button>
          <span class="w-8 text-center">${item.quantity}</span>
          <button onclick="increaseQuantity(${item.id})" class="w-8 h-8 bg-gray-200 rounded hover:bg-gray-300">+</button>
          <button onclick="removeFromCart(${item.id})" class="ml-2 text-red-500 hover:text-red-700">✕</button>
        </div>
      </div>
    `).join('');
  }
  
  calculateTotal();
}

// Calculate Total
function calculateTotal() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const delivery = cart.length > 0 ? 10 : 0;
  const shipping = cart.length > 0 ? 5 : 0;
  const discount = appliedCoupon ? subtotal * 0.1 : 0;
  const total = subtotal + delivery + shipping - discount;
  
  document.getElementById('subtotal').textContent = `BDT ${subtotal.toFixed(2)}`;
  document.getElementById('delivery').textContent = `BDT ${delivery.toFixed(2)}`;
  document.getElementById('shipping').textContent = `BDT ${shipping.toFixed(2)}`;
  document.getElementById('discount').textContent = `-BDT ${discount.toFixed(2)}`;
  document.getElementById('total').textContent = `BDT ${total.toFixed(2)}`;
  
  // Check balance
  if (total > balance && cart.length > 0) {
    alert('Warning: Total exceeds your balance! Please add money or remove items.');
  }
}

// Increase Quantity
function increaseQuantity(productId) {
  const item = cart.find(item => item.id === productId);
  item.quantity++;
  updateCart();
}

// Decrease Quantity
function decreaseQuantity(productId) {
  const item = cart.find(item => item.id === productId);
  if (item.quantity > 1) {
    item.quantity--;
    updateCart();
  }
}

// Remove from Cart
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCart();
}

// Search Products
searchInput.addEventListener('input', (e) => {
  const searchTerm = e.target.value.toLowerCase();
  const category = categoryFilter.value;
  filterProducts(searchTerm, category);
});

// Filter by Category
categoryFilter.addEventListener('change', (e) => {
  const searchTerm = searchInput.value.toLowerCase();
  const category = e.target.value;
  filterProducts(searchTerm, category);
});

// Filter Products Function
function filterProducts(searchTerm, category) {
  let filtered = products;
  
  if (category !== 'all') {
    filtered = filtered.filter(p => p.category === category);
  }
  
  if (searchTerm) {
    filtered = filtered.filter(p => 
      p.title.toLowerCase().includes(searchTerm) ||
      p.description.toLowerCase().includes(searchTerm)
    );
  }
  
  displayProducts(filtered);
}

// Apply Coupon
document.getElementById('applyCoupon').addEventListener('click', () => {
  const couponCode = document.getElementById('couponInput').value.trim().toUpperCase();
  if (couponCode === 'SMART10') {
    appliedCoupon = couponCode;
    alert('Coupon applied! 10% discount added.');
    calculateTotal();
  } else {
    alert('Invalid coupon code.');
  }
});

// Add Money
document.getElementById('addMoney').addEventListener('click', () => {
  balance += 1000;
  balanceEl.textContent = `BDT${balance.toFixed(2)}`;
  alert('BDT 1000 added to your balance!');
  calculateTotal();
});

// Checkout
document.getElementById('checkout').addEventListener('click', () => {
  const total = parseFloat(document.getElementById('total').textContent.replace('$', ''));
  
  if (cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }
  
  if (total > balance) {
    alert('Insufficient balance! Please add money or remove items.');
    return;
  }
  
  balance -= total;
  balanceEl.textContent = `BDT${balance.toFixed(2)}`;
  cart = [];
  appliedCoupon = null;
  updateCart();
  cartModal.classList.add('hidden');
  alert('Order placed successfully! Thank you for shopping with us.');
});

// Cart Modal
cartBtn.addEventListener('click', () => {
  cartModal.classList.remove('hidden');
  updateCartDisplay();
});

closeCart.addEventListener('click', () => {
  cartModal.classList.add('hidden');
});

cartModal.addEventListener('click', (e) => {
  if (e.target === cartModal) {
    cartModal.classList.add('hidden');
  }
});

// Contact Form
document.getElementById('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  document.getElementById('contactSuccess').classList.remove('hidden');
  document.getElementById('contactForm').reset();
  setTimeout(() => {
    document.getElementById('contactSuccess').classList.add('hidden');
  }, 3000);
});

// Back to Top
document.getElementById('backToTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Active Link Highlighting
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
  link.addEventListener('click', function() {
    navLinks.forEach(l => l.classList.remove('active-link'));
    this.classList.add('active-link');
  });
});

// Load Reviews
function loadReviews() {
  const reviewsContainer = document.getElementById('reviewsContainer');
  const reviews = [
    { name: 'Shakib', comment: 'Great products and fast delivery!', rating: 5, date: '2025-01-15' },
    { name: 'Mushfiq', comment: 'Excellent customer service and quality items.', rating: 5, date: '2025-01-20' },
    { name: 'Mahmudullah', comment: 'Best online shopping experience!', rating: 4, date: '2025-01-25' }
  ];
  
  reviewsContainer.innerHTML = reviews.map(review => `
    <div class="bg-gray-50 rounded-lg p-6 shadow">
      <div class="flex items-center justify-between mb-4">
        <h4 class="font-semibold">${review.name}</h4>
        <span class="text-yellow-500">${'★'.repeat(review.rating)}</span>
      </div>
      <p class="text-gray-600 mb-2">${review.comment}</p>
      <p class="text-sm text-gray-400">${review.date}</p>
    </div>
  `).join('');
}

// Banner Slider
let currentSlide = 0;
const slides = document.querySelectorAll('.banner-slide');
const indicators = document.querySelectorAll('.banner-indicator');
const totalSlides = slides.length;

function showSlide(index) {
  // Hide all slides
  slides.forEach(slide => {
    slide.style.opacity = '0';
  });
  
  // Show current slide
  slides[index].style.opacity = '1';
  
  // Update indicators
  indicators.forEach((indicator, i) => {
    if (i === index) {
      indicator.style.backgroundColor = 'white';
    } else {
      indicator.style.backgroundColor = 'rgba(255, 255, 255, 0.5)';
    }
  });
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % totalSlides;
  showSlide(currentSlide);
}

function prevSlide() {
  currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
  showSlide(currentSlide);
}

// Auto slide every 4 seconds
let autoSlideInterval = setInterval(nextSlide, 4000);

// Manual controls
document.getElementById('nextSlide').addEventListener('click', () => {
  clearInterval(autoSlideInterval);
  nextSlide();
  autoSlideInterval = setInterval(nextSlide, 4000);
});

document.getElementById('prevSlide').addEventListener('click', () => {
  clearInterval(autoSlideInterval);
  prevSlide();
  autoSlideInterval = setInterval(nextSlide, 4000);
});

// Indicator controls
indicators.forEach((indicator, index) => {
  indicator.addEventListener('click', () => {
    clearInterval(autoSlideInterval);
    currentSlide = index;
    showSlide(currentSlide);
    autoSlideInterval = setInterval(nextSlide, 4000);
  });
});

// Initialize App
fetchProducts();
loadReviews();
