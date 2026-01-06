// Toggle class active untuk navbar
const navbarNav = document.querySelector('.navbar-nav');
const hamburgerMenu = document.querySelector('#hamburger-menu');

// Ketika hamburger menu di klik
hamburgerMenu.onclick = (e) => {
    e.stopPropagation();
    navbarNav.classList.toggle('active');
};

// Klik di luar sidebar untuk menghilangkan nav
document.addEventListener('click', function(e) {
    if (!hamburgerMenu.contains(e.target) && !navbarNav.contains(e.target)) {
        navbarNav.classList.remove('active');
    }
});

// Navbar scroll effect
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Smooth scroll untuk nav links
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        
        navbarNav.classList.remove('active');
        
        window.scrollTo({
            top: targetSection.offsetTop - 70,
            behavior: 'smooth'
        });
    });
});

// Back to Top Button
const backToTopButton = document.getElementById('back-to-top');
window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
        backToTopButton.classList.add('visible');
    } else {
        backToTopButton.classList.remove('visible');
    }
});

backToTopButton.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// Reveal animation on scroll
const revealElements = document.querySelectorAll('.reveal');
const revealOnScroll = () => {
    revealElements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;
        
        if (elementTop < windowHeight - 100) {
            element.classList.add('active');
        }
    });
};

window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);

// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];
const cartButton = document.getElementById('cart-button');
const cartDropdown = document.querySelector('.cart-dropdown');
const cartCount = document.querySelector('.cart-count');
const cartItemsContainer = document.querySelector('.cart-items');
const totalPriceElement = document.querySelector('.total-price');
const checkoutButton = document.querySelector('.checkout-btn');
const clearCartButton = document.querySelector('.clear-cart-btn');

// Toggle cart dropdown
cartButton.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    cartDropdown.classList.toggle('active');
    updateCartDisplay();
});

// Close cart when clicking outside
document.addEventListener('click', (e) => {
    if (!cartButton.contains(e.target) && !cartDropdown.contains(e.target)) {
        cartDropdown.classList.remove('active');
    }
});

// Add to cart functionality
document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', function() {
        const name = this.getAttribute('data-name');
        const price = parseInt(this.getAttribute('data-price'));
        
        addToCart(name, price);
        showToast(`${name} ditambahkan ke keranjang!`);
        updateCartCount();
        updateCartDisplay();
    });
});

function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }
    
    saveCartToStorage();
}

function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    saveCartToStorage();
    updateCartCount();
    updateCartDisplay();
}

function updateQuantity(name, newQuantity) {
    const item = cart.find(item => item.name === name);
    if (item) {
        if (newQuantity <= 0) {
            removeFromCart(name);
        } else {
            item.quantity = newQuantity;
        }
        saveCartToStorage();
        updateCartCount();
        updateCartDisplay();
    }
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function updateCartDisplay() {
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Keranjang kosong</p>';
        totalPriceElement.textContent = 'IDR 0';
        return;
    }
    
    let totalPrice = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        totalPrice += itemTotal;
        
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item';
        cartItemElement.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p class="cart-item-price">IDR ${item.price.toLocaleString()}</p>
            </div>
            <div class="cart-item-quantity">
                <button class="quantity-btn minus" data-name="${item.name}">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-btn plus" data-name="${item.name}">+</button>
                <button class="remove-item" data-name="${item.name}">&times;</button>
            </div>
        `;
        
        cartItemsContainer.appendChild(cartItemElement);
    });
    
    totalPriceElement.textContent = `IDR ${totalPrice.toLocaleString()}`;
    
    // Add event listeners to quantity buttons
    document.querySelectorAll('.quantity-btn.minus').forEach(button => {
        button.addEventListener('click', function() {
            const name = this.getAttribute('data-name');
            const item = cart.find(item => item.name === name);
            if (item) {
                updateQuantity(name, item.quantity - 1);
            }
        });
    });
    
    document.querySelectorAll('.quantity-btn.plus').forEach(button => {
        button.addEventListener('click', function() {
            const name = this.getAttribute('data-name');
            const item = cart.find(item => item.name === name);
            if (item) {
                updateQuantity(name, item.quantity + 1);
            }
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', function() {
            const name = this.getAttribute('data-name');
            removeFromCart(name);
            showToast(`${name} dihapus dari keranjang`);
        });
    });
}

function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function clearCart() {
    cart = [];
    saveCartToStorage();
    updateCartCount();
    updateCartDisplay();
    showToast('Keranjang dikosongkan');
}

clearCartButton.addEventListener('click', clearCart);

// Toast Notification
const toast = document.getElementById('toast');
function showToast(message) {
    toast.querySelector('.toast-message').textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Search functionality
const searchInput = document.querySelector('.search-input');
const searchResults = document.querySelector('.search-results');

searchInput.addEventListener('input', function() {
    const searchTerm = this.value.toLowerCase().trim();
    searchResults.innerHTML = '';
    
    if (searchTerm.length < 2) {
        searchResults.style.display = 'none';
        return;
    }
    
    const menuCards = document.querySelectorAll('.menu-card');
    const results = [];
    
    menuCards.forEach(card => {
        const title = card.querySelector('.menu-card-title').textContent.toLowerCase();
        const desc = card.querySelector('.menu-card-desc').textContent.toLowerCase();
        const price = card.getAttribute('data-price');
        const category = card.getAttribute('data-category');
        
        if (title.includes(searchTerm) || desc.includes(searchTerm) || category.includes(searchTerm)) {
            results.push({
                name: card.querySelector('.menu-card-title').textContent,
                price: price,
                element: card
            });
        }
    });
    
    if (results.length > 0) {
        searchResults.style.display = 'block';
        
        results.forEach(result => {
            const resultItem = document.createElement('div');
            resultItem.className = 'search-result-item';
            resultItem.innerHTML = `
                <span class="search-result-name">${result.name}</span>
                <span class="search-result-price">IDR ${parseInt(result.price).toLocaleString()}</span>
            `;
            
            resultItem.addEventListener('click', () => {
                result.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                result.element.style.animation = 'pulse 1s';
                setTimeout(() => {
                    result.element.style.animation = '';
                }, 1000);
                searchInput.value = '';
                searchResults.style.display = 'none';
            });
            
            searchResults.appendChild(resultItem);
        });
    } else {
        searchResults.style.display = 'block';
        searchResults.innerHTML = '<div class="search-result-item">Tidak ditemukan</div>';
    }
});

// Close search results when clicking outside
document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
        searchResults.style.display = 'none';
    }
});

// Menu filtering
const filterButtons = document.querySelectorAll('.filter-btn');
const menuCards = document.querySelectorAll('.menu-card');

filterButtons.forEach(button => {
    button.addEventListener('click', function() {
        // Remove active class from all buttons
        filterButtons.forEach(btn => btn.classList.remove('active'));
        // Add active class to clicked button
        this.classList.add('active');
        
        const filter = this.getAttribute('data-filter');
        
        menuCards.forEach(card => {
            const category = card.getAttribute('data-category');
            
            if (filter === 'all' || category === filter) {
                card.style.display = 'block';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                }, 100);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    });
});

// Form submission
const contactForm = document.querySelector('.contact-form');
contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(this);
    const data = Object.fromEntries(formData);
    
    // Simple validation
    if (!data.name || !data.email || !data.phone || !data.message) {
        showToast('Harap isi semua field yang diperlukan');
        return;
    }
    
    // Simulate form submission
    showToast('Pesan berhasil dikirim! Kami akan menghubungi Anda segera.');
    this.reset();
});

// Checkout functionality
checkoutButton.addEventListener('click', () => {
    if (cart.length === 0) {
        showToast('Keranjang kosong, tambahkan item terlebih dahulu');
        return;
    }
    
    // Create checkout modal
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">Checkout</h3>
                <button class="close-modal">&times;</button>
            </div>
            
            <form id="checkout-form">
                <div class="form-group">
                    <label for="name">Nama Lengkap</label>
                    <input type="text" id="name" required>
                </div>
                
                <div class="form-group">
                    <label for="phone">Nomor Telepon</label>
                    <input type="tel" id="phone" required>
                </div>
                
                <div class="form-group">
                    <label for="address">Alamat Pengiriman</label>
                    <textarea id="address" required></textarea>
                </div>
                
                <div class="form-group">
                    <label for="notes">Catatan (opsional)</label>
                    <textarea id="notes" placeholder="Contoh: Tanpa gula, extra susu, dll."></textarea>
                </div>
                
                <div class="form-group">
                    <label>Metode Pembayaran</label>
                    <div class="payment-methods">
                        <div class="payment-method active" data-method="cash">
                            <i data-feather="dollar-sign"></i>
                            <span>Cash</span>
                        </div>
                        <div class="payment-method" data-method="transfer">
                            <i data-feather="credit-card"></i>
                            <span>Transfer</span>
                        </div>
                        <div class="payment-method" data-method="qris">
                            <i data-feather="smartphone"></i>
                            <span>QRIS</span>
                        </div>
                    </div>
                    <input type="hidden" id="payment-method" value="cash" required>
                </div>
                
                <div class="modal-summary">
                    <h4>Ringkasan Pesanan</h4>
                    ${cart.map(item => `
                        <div class="summary-item">
                            <span>${item.name} x${item.quantity}</span>
                            <span>IDR ${(item.price * item.quantity).toLocaleString()}</span>
                        </div>
                    `).join('')}
                    <div class="summary-total">
                        <span>Total</span>
                        <span>IDR ${cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toLocaleString()}</span>
                    </div>
                </div>
                
                <button type="submit" class="btn">Konfirmasi Pesanan</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
    feather.replace();
    
    // Payment method selection
    const paymentMethods = modal.querySelectorAll('.payment-method');
    const paymentMethodInput = modal.querySelector('#payment-method');
    
    paymentMethods.forEach(method => {
        method.addEventListener('click', () => {
            paymentMethods.forEach(m => m.classList.remove('active'));
            method.classList.add('active');
            paymentMethodInput.value = method.getAttribute('data-method');
        });
    });
    
    // Close modal
    const closeModal = modal.querySelector('.close-modal');
    closeModal.addEventListener('click', () => {
        modal.remove();
    });
    
    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    // Handle form submission
    const checkoutForm = modal.querySelector('#checkout-form');
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(checkoutForm);
        const orderData = Object.fromEntries(formData);
        
        // Simulate order processing
        showToast('Pesanan berhasil dikonfirmasi! Kami akan menghubungi Anda untuk konfirmasi.');
        
        // Clear cart
        clearCart();
        
        // Close modal
        modal.remove();
        
        // Simulate sending data to server
        console.log('Order submitted:', {
            ...orderData,
            items: cart,
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            timestamp: new Date().toISOString()
        });
    });
});

// Initialize cart count on page load
updateCartCount();
updateCartDisplay();

// Update current year in footer
document.getElementById('current-year').textContent = new Date().getFullYear();

// Add hover effect to menu cards
menuCards.forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-10px)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
});

// Initialize feather icons
feather.replace();