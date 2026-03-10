// Global variables
let products = [];
let filteredProducts = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', async () => {
    await loadProducts();
    setupEventListeners();
    initializeSampleData(); // For demo purposes
});

// Load products from API
async function loadProducts() {
    const response = await api.getProducts();
    if (response.success) {
        products = response.data;
        filteredProducts = [...products];
        displayProducts(products);
    } else {
        // If no products, load sample data
        await loadSampleProducts();
    }
}

// Load sample products if database is empty
async function loadSampleProducts() {
    const sampleProducts = [
        {
            name: "Smart Watch Pro",
            description: "Advanced fitness tracker with heart rate monitor",
            price: 199.99,
            category: "electronics",
            imageUrl: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500",
            stock: 50
        },
        {
            name: "Premium Headphones",
            description: "Wireless noise-cancelling headphones",
            price: 299.99,
            category: "electronics",
            imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
            stock: 30
        },
        {
            name: "Designer T-Shirt",
            description: "Premium cotton casual wear",
            price: 49.99,
            category: "clothing",
            imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
            stock: 100
        },
        {
            name: "Coffee Maker",
            description: "Automatic espresso machine",
            price: 399.99,
            category: "home",
            imageUrl: "https://images.unsplash.com/photo-1517668808822-9ebb2f2a0e1f?w=500",
            stock: 20
        },
        {
            name: "JavaScript: The Good Parts",
            description: "Essential programming book",
            price: 29.99,
            category: "books",
            imageUrl: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500",
            stock: 200
        },
        {
            name: "Laptop Backpack",
            description: "Water-resistant with USB charging port",
            price: 79.99,
            category: "electronics",
            imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
            stock: 75
        }
    ];
    
    // Add sample products to database
    for (const product of sampleProducts) {
        await api.addProduct(product);
    }
    
    // Reload products
    await loadProducts();
}

// Display products in grid
function displayProducts(productsToShow) {
    const productsGrid = document.getElementById('productsGrid');
    
    if (!productsGrid) return;
    
    if (productsToShow.length === 0) {
        productsGrid.innerHTML = '<p class="no-products">No products found</p>';
        return;
    }
    
    productsGrid.innerHTML = productsToShow.map(product => `
        <div class="product-card" data-product-id="${product._id}">
            <img src="${product.imageUrl}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description.substring(0, 100)}...</p>
                <p class="product-price">$${product.price.toFixed(2)}</p>
                <div class="product-actions">
                    <button class="btn-add-cart" onclick="addToCart('${product._id}')">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button class="btn-wishlist" onclick="addToWishlist('${product._id}')">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Filter and sort functions
function filterProducts() {
    const category = document.getElementById('categoryFilter').value;
    
    if (category === 'all') {
        filteredProducts = [...products];
    } else {
        filteredProducts = products.filter(product => product.category === category);
    }
    
    sortProducts();
}

function sortProducts() {
    const sortBy = document.getElementById('sortFilter').value;
    
    switch (sortBy) {
        case 'price-low':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }
    
    displayProducts(filteredProducts);
}

// Setup event listeners
function setupEventListeners() {
    // Smooth scroll for navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
            
            // Update active link
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
    
    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modal = document.getElementById('checkoutModal');
            if (modal.classList.contains('active')) {
                closeCheckout();
            }
            
            const cartSidebar = document.getElementById('cartSidebar');
            if (cartSidebar.classList.contains('active')) {
                cartSidebar.classList.remove('active');
            }
            
            const wishlistSidebar = document.getElementById('wishlistSidebar');
            if (wishlistSidebar.classList.contains('active')) {
                wishlistSidebar.classList.remove('active');
            }
        }
    });
}

// Toast notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// User menu (simplified for demo)
function toggleUserMenu() {
    showToast('User menu would open here', 'info');
}

// Initialize sample data (for demo purposes)
function initializeSampleData() {
    // Add sample discount codes if none exist
    setTimeout(async () => {
        const discountsResponse = await api.getDiscounts();
        if (discountsResponse.success && discountsResponse.data.length === 0) {
            const sampleDiscounts = [
                {
                    code: "WELCOME10",
                    discountType: "percentage",
                    discountValue: 10,
                    minOrderAmount: 50,
                    maxDiscountAmount: 100,
                    validFrom: new Date(),
                    validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
                    usageLimit: 100,
                    isActive: true
                },
                {
                    code: "FLAT20",
                    discountType: "fixed",
                    discountValue: 20,
                    minOrderAmount: 100,
                    validFrom: new Date(),
                    validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                    usageLimit: 50,
                    isActive: true
                },
                {
                    code: "SUMMER25",
                    discountType: "percentage",
                    discountValue: 25,
                    minOrderAmount: 150,
                    maxDiscountAmount: 150,
                    validFrom: new Date(),
                    validTo: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
                    usageLimit: 200,
                    isActive: true
                }
            ];
            
            for (const discount of sampleDiscounts) {
                await api.addDiscount(discount);
            }
            
            console.log('Sample discount codes added!');
        }
    }, 2000);
}

// Make functions globally available
window.addToCart = addToCart;
window.addToWishlist = addToWishlist;
window.toggleCart = toggleCart;
window.toggleWishlist = toggleWishlist;
window.toggleUserMenu = toggleUserMenu;
window.filterProducts = filterProducts;
window.sortProducts = sortProducts;
window.applyDiscount = applyDiscount;
window.checkout = checkout;
window.closeCheckout = closeCheckout;
window.placeOrder = placeOrder;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.removeFromWishlist = removeFromWishlist;
window.moveToCart = moveToCart;