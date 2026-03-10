const express = require('express');
const router = express.Router();
const db = require('../models/db');

// Middleware to handle async errors
const asyncHandler = fn => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

// ==================== PRODUCT ROUTES ====================

// Get all products
router.get('/products', asyncHandler(async (req, res) => {
    const products = await db.Product.find();
    res.json({ success: true, data: products });
}));

// Get single product
router.get('/products/:id', asyncHandler(async (req, res) => {
    const product = await db.Product.findById(req.params.id);
    if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: product });
}));

// Add new product (admin only - simplified for demo)
router.post('/products', asyncHandler(async (req, res) => {
    const product = new db.Product(req.body);
    await product.save();
    res.status(201).json({ success: true, data: product });
}));

// ==================== CART ROUTES ====================

// Get user's cart
router.get('/cart/:userId', asyncHandler(async (req, res) => {
    let cart = await db.Cart.findOne({ userId: req.params.userId })
        .populate('items.productId');
    
    if (!cart) {
        cart = new db.Cart({
            userId: req.params.userId,
            items: [],
            totalAmount: 0
        });
        await cart.save();
    }
    
    res.json({ success: true, data: cart });
}));

// Add item to cart
router.post('/cart/add', asyncHandler(async (req, res) => {
    const { userId, productId, quantity } = req.body;
    
    const product = await db.Product.findById(productId);
    if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    let cart = await db.Cart.findOne({ userId });
    
    if (!cart) {
        cart = new db.Cart({
            userId,
            items: [],
            totalAmount: 0
        });
    }
    
    const existingItem = cart.items.find(item => 
        item.productId.toString() === productId
    );
    
    if (existingItem) {
        existingItem.quantity += quantity;
        existingItem.price = product.price;
    } else {
        cart.items.push({
            productId,
            quantity,
            price: product.price
        });
    }
    
    // Calculate total amount
    cart.totalAmount = cart.items.reduce((total, item) => 
        total + (item.price * item.quantity), 0
    );
    
    cart.updatedAt = Date.now();
    await cart.save();
    
    res.json({ success: true, data: cart });
}));

// Remove item from cart
router.delete('/cart/:userId/item/:productId', asyncHandler(async (req, res) => {
    const cart = await db.Cart.findOne({ userId: req.params.userId });
    
    if (!cart) {
        return res.status(404).json({ success: false, message: 'Cart not found' });
    }
    
    cart.items = cart.items.filter(item => 
        item.productId.toString() !== req.params.productId
    );
    
    cart.totalAmount = cart.items.reduce((total, item) => 
        total + (item.price * item.quantity), 0
    );
    
    cart.updatedAt = Date.now();
    await cart.save();
    
    res.json({ success: true, data: cart });
}));

// Update cart item quantity
router.put('/cart/update', asyncHandler(async (req, res) => {
    const { userId, productId, quantity } = req.body;
    
    const cart = await db.Cart.findOne({ userId });
    
    if (!cart) {
        return res.status(404).json({ success: false, message: 'Cart not found' });
    }
    
    const item = cart.items.find(item => 
        item.productId.toString() === productId
    );
    
    if (!item) {
        return res.status(404).json({ success: false, message: 'Item not found in cart' });
    }
    
    item.quantity = quantity;
    
    cart.totalAmount = cart.items.reduce((total, item) => 
        total + (item.price * item.quantity), 0
    );
    
    cart.updatedAt = Date.now();
    await cart.save();
    
    res.json({ success: true, data: cart });
}));

// ==================== WISHLIST ROUTES ====================

// Get user's wishlist
router.get('/wishlist/:userId', asyncHandler(async (req, res) => {
    let wishlist = await db.Wishlist.findOne({ userId: req.params.userId })
        .populate('items.productId');
    
    if (!wishlist) {
        wishlist = new db.Wishlist({
            userId: req.params.userId,
            items: []
        });
        await wishlist.save();
    }
    
    res.json({ success: true, data: wishlist });
}));

// Add item to wishlist
router.post('/wishlist/add', asyncHandler(async (req, res) => {
    const { userId, productId } = req.body;
    
    const product = await db.Product.findById(productId);
    if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    let wishlist = await db.Wishlist.findOne({ userId });
    
    if (!wishlist) {
        wishlist = new db.Wishlist({
            userId,
            items: []
        });
    }
    
    const existingItem = wishlist.items.find(item => 
        item.productId.toString() === productId
    );
    
    if (!existingItem) {
        wishlist.items.push({ productId });
        await wishlist.save();
    }
    
    res.json({ success: true, data: wishlist });
}));

// Remove item from wishlist
router.delete('/wishlist/:userId/item/:productId', asyncHandler(async (req, res) => {
    const wishlist = await db.Wishlist.findOne({ userId: req.params.userId });
    
    if (!wishlist) {
        return res.status(404).json({ success: false, message: 'Wishlist not found' });
    }
    
    wishlist.items = wishlist.items.filter(item => 
        item.productId.toString() !== req.params.productId
    );
    
    await wishlist.save();
    
    res.json({ success: true, data: wishlist });
}));

// ==================== DISCOUNT ROUTES ====================

// Get all active discount codes (admin only - simplified)
router.get('/discounts', asyncHandler(async (req, res) => {
    const currentDate = new Date();
    const discounts = await db.Discount.find({
        isActive: true,
        validFrom: { $lte: currentDate },
        validTo: { $gte: currentDate }
    });
    
    res.json({ success: true, data: discounts });
}));

// Validate discount code
router.post('/discounts/validate', asyncHandler(async (req, res) => {
    const { code, orderAmount } = req.body;
    
    const discount = await db.Discount.findOne({
        code: code.toUpperCase(),
        isActive: true,
        validFrom: { $lte: new Date() },
        validTo: { $gte: new Date() }
    });
    
    if (!discount) {
        return res.status(404).json({ 
            success: false, 
            message: 'Invalid or expired discount code' 
        });
    }
    
    if (discount.usageLimit && discount.usedCount >= discount.usageLimit) {
        return res.status(400).json({ 
            success: false, 
            message: 'Discount code usage limit exceeded' 
        });
    }
    
    if (orderAmount < discount.minOrderAmount) {
        return res.status(400).json({ 
            success: false, 
            message: `Minimum order amount of $${discount.minOrderAmount} required` 
        });
    }
    
    let discountAmount = 0;
    if (discount.discountType === 'percentage') {
        discountAmount = (orderAmount * discount.discountValue) / 100;
        if (discount.maxDiscountAmount) {
            discountAmount = Math.min(discountAmount, discount.maxDiscountAmount);
        }
    } else {
        discountAmount = discount.discountValue;
    }
    
    res.json({
        success: true,
        data: {
            discount,
            discountAmount,
            finalAmount: orderAmount - discountAmount
        }
    });
}));

// Create new discount code (admin only - simplified for demo)
router.post('/discounts', asyncHandler(async (req, res) => {
    const discount = new db.Discount({
        ...req.body,
        code: req.body.code.toUpperCase()
    });
    await discount.save();
    
    res.status(201).json({ success: true, data: discount });
}));

// ==================== ORDER ROUTES ====================

// Create new order
router.post('/orders', asyncHandler(async (req, res) => {
    const { userId, shippingAddress, paymentMethod, discountCode } = req.body;
    
    // Get user's cart
    const cart = await db.Cart.findOne({ userId }).populate('items.productId');
    
    if (!cart || cart.items.length === 0) {
        return res.status(400).json({ 
            success: false, 
            message: 'Cart is empty' 
        });
    }
    
    const subtotal = cart.totalAmount;
    let discountAmount = 0;
    
    // Apply discount if provided
    if (discountCode) {
        const discount = await db.Discount.findOne({ code: discountCode.toUpperCase() });
        if (discount && discount.isActive) {
            if (discount.discountType === 'percentage') {
                discountAmount = (subtotal * discount.discountValue) / 100;
                if (discount.maxDiscountAmount) {
                    discountAmount = Math.min(discountAmount, discount.maxDiscountAmount);
                }
            } else {
                discountAmount = discount.discountValue;
            }
            
            // Update discount usage
            discount.usedCount += 1;
            await discount.save();
        }
    }
    
    const totalAmount = subtotal - discountAmount;
    
    // Create order
    const order = new db.Order({
        userId,
        items: cart.items.map(item => ({
            productId: item.productId._id,
            quantity: item.quantity,
            price: item.price
        })),
        subtotal,
        discountCode,
        discountAmount,
        totalAmount,
        shippingAddress,
        paymentMethod
    });
    
    await order.save();
    
    // Clear user's cart after successful order
    cart.items = [];
    cart.totalAmount = 0;
    await cart.save();
    
    res.status(201).json({ 
        success: true, 
        data: order,
        message: 'Order placed successfully!' 
    });
}));

// Get user's orders
router.get('/orders/:userId', asyncHandler(async (req, res) => {
    const orders = await db.Order.find({ userId: req.params.userId })
        .populate('items.productId')
        .sort({ createdAt: -1 });
    
    res.json({ success: true, data: orders });
}));

module.exports = router;