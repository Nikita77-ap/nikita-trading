// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Simulated user ID (in real app, this would come from authentication)
const USER_ID = 'user123';

// API Service
const api = {
    // Products
    async getProducts() {
        try {
            const response = await fetch(`${API_BASE_URL}/products`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching products:', error);
            showToast('Failed to load products', 'error');
            return { success: false, data: [] };
        }
    },

    async addProduct(product) {
        try {
            const response = await fetch(`${API_BASE_URL}/products`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(product)
            });
            return await response.json();
        } catch (error) {
            console.error('Error adding product:', error);
            showToast('Failed to add product', 'error');
            return { success: false };
        }
    },

    // Cart
    async getCart() {
        try {
            const response = await fetch(`${API_BASE_URL}/cart/${USER_ID}`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching cart:', error);
            showToast('Failed to load cart', 'error');
            return { success: false, data: { items: [], totalAmount: 0 } };
        }
    },

    async addToCart(productId, quantity = 1) {
        try {
            const response = await fetch(`${API_BASE_URL}/cart/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: USER_ID, productId, quantity })
            });
            const data = await response.json();
            if (data.success) {
                showToast('Item added to cart', 'success');
                updateCartDisplay();
            }
            return data;
        } catch (error) {
            console.error('Error adding to cart:', error);
            showToast('Failed to add item to cart', 'error');
            return { success: false };
        }
    },

    async removeFromCart(productId) {
        try {
            const response = await fetch(`${API_BASE_URL}/cart/${USER_ID}/item/${productId}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (data.success) {
                showToast('Item removed from cart', 'info');
                updateCartDisplay();
            }
            return data;
        } catch (error) {
            console.error('Error removing from cart:', error);
            showToast('Failed to remove item from cart', 'error');
            return { success: false };
        }
    },

    async updateCartItem(productId, quantity) {
        try {
            const response = await fetch(`${API_BASE_URL}/cart/update`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: USER_ID, productId, quantity })
            });
            const data = await response.json();
            if (data.success) {
                updateCartDisplay();
            }
            return data;
        } catch (error) {
            console.error('Error updating cart:', error);
            showToast('Failed to update cart', 'error');
            return { success: false };
        }
    },

    // Wishlist
    async getWishlist() {
        try {
            const response = await fetch(`${API_BASE_URL}/wishlist/${USER_ID}`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching wishlist:', error);
            showToast('Failed to load wishlist', 'error');
            return { success: false, data: { items: [] } };
        }
    },

    async addToWishlist(productId) {
        try {
            const response = await fetch(`${API_BASE_URL}/wishlist/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: USER_ID, productId })
            });
            const data = await response.json();
            if (data.success) {
                showToast('Added to wishlist', 'success');
                updateWishlistDisplay();
            }
            return data;
        } catch (error) {
            console.error('Error adding to wishlist:', error);
            showToast('Failed to add to wishlist', 'error');
            return { success: false };
        }
    },

    async removeFromWishlist(productId) {
        try {
            const response = await fetch(`${API_BASE_URL}/wishlist/${USER_ID}/item/${productId}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (data.success) {
                showToast('Removed from wishlist', 'info');
                updateWishlistDisplay();
            }
            return data;
        } catch (error) {
            console.error('Error removing from wishlist:', error);
            showToast('Failed to remove from wishlist', 'error');
            return { success: false };
        }
    },

    // Discounts
    async getDiscounts() {
        try {
            const response = await fetch(`${API_BASE_URL}/discounts`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching discounts:', error);
            return { success: false, data: [] };
        }
    },

    async validateDiscount(code, orderAmount) {
        try {
            const response = await fetch(`${API_BASE_URL}/discounts/validate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code, orderAmount })
            });
            return await response.json();
        } catch (error) {
            console.error('Error validating discount:', error);
            showToast('Failed to validate discount code', 'error');
            return { success: false };
        }
    },

    async addDiscount(discount) {
        try {
            const response = await fetch(`${API_BASE_URL}/discounts`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(discount)
            });
            const data = await response.json();
            if (data.success) {
                showToast('Discount code added successfully', 'success');
            }
            return data;
        } catch (error) {
            console.error('Error adding discount:', error);
            showToast('Failed to add discount code', 'error');
            return { success: false };
        }
    },

    // Orders
    async createOrder(orderData) {
        try {
            const response = await fetch(`${API_BASE_URL}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...orderData, userId: USER_ID })
            });
            const data = await response.json();
            if (data.success) {
                showToast('Order placed successfully!', 'success');
                closeCheckout();
                updateCartDisplay();
            }
            return data;
        } catch (error) {
            console.error('Error creating order:', error);
            showToast('Failed to place order', 'error');
            return { success: false };
        }
    },

    async getUserOrders() {
        try {
            const response = await fetch(`${API_BASE_URL}/orders/${USER_ID}`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching orders:', error);
            return { success: false, data: [] };
        }
    }
};