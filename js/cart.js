// Cart and Wishlist State
let currentCart = { items: [], totalAmount: 0 };
let currentWishlist = { items: [] };
let appliedDiscount = null;

// Initialize cart and wishlist on page load
document.addEventListener('DOMContentLoaded', () => {
    updateCartDisplay();
    updateWishlistDisplay();
});

// Cart Functions
async function updateCartDisplay() {
    const response = await api.getCart();
    if (response.success) {
        currentCart = response.data;
        renderCart();
        updateCartCount();
    }
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartItems || !cartTotal) return;
    
    if (currentCart.items.length === 0) {
        cartItems.innerHTML = '<p class="empty-message">Your cart is empty</p>';
        cartTotal.textContent = '$0.00';
        return;
    }
    
    cartItems.innerHTML = currentCart.items.map(item => `
        <div class="cart-item" data-product-id="${item.productId._id}">
            <img src="${item.productId.imageUrl || 'https://via.placeholder.com/60'}" 
                 alt="${item.productId.name}" 
                 class="cart-item-image">
            <div class="cart-item-details">
                <h4 class="cart-item-title">${item.productId.name}</h4>
                <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity('${item.productId._id}', ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity('${item.productId._id}', ${item.quantity + 1})">+</button>
                    <i class="fas fa-trash remove-item" onclick="removeFromCart('${item.productId._id}')"></i>
                </div>
            </div>
        </div>
    `).join('');
    
    // Calculate total with discount if applied
    let total = currentCart.totalAmount;
    if (appliedDiscount) {
        total = appliedDiscount.finalAmount;
    }
    cartTotal.textContent = `$${total.toFixed(2)}`;
}

function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        const totalItems = currentCart.items.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

async function addToCart(productId, quantity = 1) {
    await api.addToCart(productId, quantity);
}

async function removeFromCart(productId) {
    await api.removeFromCart(productId);
}

async function updateQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    await api.updateCartItem(productId, newQuantity);
}

// Wishlist Functions
async function updateWishlistDisplay() {
    const response = await api.getWishlist();
    if (response.success) {
        currentWishlist = response.data;
        renderWishlist();
        updateWishlistCount();
    }
}

function renderWishlist() {
    const wishlistItems = document.getElementById('wishlistItems');
    
    if (!wishlistItems) return;
    
    if (currentWishlist.items.length === 0) {
        wishlistItems.innerHTML = '<p class="empty-message">Your wishlist is empty</p>';
        return;
    }
    
    wishlistItems.innerHTML = currentWishlist.items.map(item => `
        <div class="wishlist-item" data-product-id="${item.productId._id}">
            <img src="${item.productId.imageUrl || 'https://via.placeholder.com/60'}" 
                 alt="${item.productId.name}" 
                 class="cart-item-image">
            <div class="cart-item-details">
                <h4 class="cart-item-title">${item.productId.name}</h4>
                <p class="cart-item-price">$${item.productId.price.toFixed(2)}</p>
                <div class="cart-item-actions">
                    <button class="btn-small btn-primary" onclick="moveToCart('${item.productId._id}')">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <i class="fas fa-trash remove-item" onclick="removeFromWishlist('${item.productId._id}')"></i>
                </div>
            </div>
        </div>
    `).join('');
}

function updateWishlistCount() {
    const wishlistCount = document.getElementById('wishlistCount');
    if (wishlistCount) {
        wishlistCount.textContent = currentWishlist.items.length;
    }
}

async function addToWishlist(productId) {
    await api.addToWishlist(productId);
}

async function removeFromWishlist(productId) {
    await api.removeFromWishlist(productId);
}

async function moveToCart(productId) {
    await addToCart(productId);
    await removeFromWishlist(productId);
}

// Toggle Sidebars
function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    cartSidebar.classList.toggle('active');
    
    // Close wishlist if open
    const wishlistSidebar = document.getElementById('wishlistSidebar');
    if (wishlistSidebar.classList.contains('active')) {
        wishlistSidebar.classList.remove('active');
    }
}

function toggleWishlist() {
    const wishlistSidebar = document.getElementById('wishlistSidebar');
    wishlistSidebar.classList.toggle('active');
    
    // Close cart if open
    const cartSidebar = document.getElementById('cartSidebar');
    if (cartSidebar.classList.contains('active')) {
        cartSidebar.classList.remove('active');
    }
}

// Close sidebars when clicking outside
document.addEventListener('click', (e) => {
    const cartSidebar = document.getElementById('cartSidebar');
    const wishlistSidebar = document.getElementById('wishlistSidebar');
    const cartIcon = document.querySelector('.fa-shopping-cart').parentElement;
    const wishlistIcon = document.querySelector('.fa-heart').parentElement;
    
    if (cartSidebar.classList.contains('active') && 
        !cartSidebar.contains(e.target) && 
        !cartIcon.contains(e.target)) {
        cartSidebar.classList.remove('active');
    }
    
    if (wishlistSidebar.classList.contains('active') && 
        !wishlistSidebar.contains(e.target) && 
        !wishlistIcon.contains(e.target)) {
        wishlistSidebar.classList.remove('active');
    }
});

// Discount Functions
async function applyDiscount() {
    const codeInput = document.getElementById('discountCode');
    const messageDiv = document.getElementById('discountMessage');
    
    if (!codeInput.value) {
        messageDiv.textContent = 'Please enter a discount code';
        messageDiv.className = 'discount-message error';
        return;
    }
    
    const response = await api.validateDiscount(codeInput.value, currentCart.totalAmount);
    
    if (response.success) {
        appliedDiscount = response.data;
        messageDiv.textContent = `Discount applied! You saved $${response.data.discountAmount.toFixed(2)}`;
        messageDiv.className = 'discount-message success';
        renderCart(); // Update cart total
    } else {
        messageDiv.textContent = response.message || 'Invalid discount code';
        messageDiv.className = 'discount-message error';
        appliedDiscount = null;
    }
}

// Checkout Functions
function checkout() {
    if (currentCart.items.length === 0) {
        showToast('Your cart is empty', 'error');
        return;
    }
    
    // Populate order summary
    const orderSummary = document.getElementById('orderSummary');
    orderSummary.innerHTML = `
        <h4>Order Summary</h4>
        <div class="summary-item">
            <span>Subtotal:</span>
            <span>$${currentCart.totalAmount.toFixed(2)}</span>
        </div>
        ${appliedDiscount ? `
            <div class="summary-item">
                <span>Discount:</span>
                <span>-$${appliedDiscount.discountAmount.toFixed(2)}</span>
            </div>
            <div class="summary-item total">
                <span>Total:</span>
                <span>$${appliedDiscount.finalAmount.toFixed(2)}</span>
            </div>
        ` : `
            <div class="summary-item total">
                <span>Total:</span>
                <span>$${currentCart.totalAmount.toFixed(2)}</span>
            </div>
        `}
    `;
    
    // Show checkout modal
    const modal = document.getElementById('checkoutModal');
    modal.classList.add('active');
    
    // Close cart sidebar
    toggleCart();
}

function closeCheckout() {
    const modal = document.getElementById('checkoutModal');
    modal.classList.remove('active');
}

async function placeOrder() {
    // Get form data
    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const state = document.getElementById('state').value;
    const zipCode = document.getElementById('zipCode').value;
    const paymentMethod = document.getElementById('paymentMethod').value;
    
    // Validate form
    if (!fullName || !email || !address || !city || !state || !zipCode) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    // Create order
    const orderData = {
        shippingAddress: {
            street: address,
            city,
            state,
            zipCode,
            country: 'USA'
        },
        paymentMethod,
        discountCode: appliedDiscount ? appliedDiscount.discount.code : null
    };
    
    await api.createOrder(orderData);
}