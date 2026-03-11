const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Get customer cart
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res, next) => {
    try {
        let cart = await Cart.findOne({ customer_id: req.user._id }).populate('items.product_id');

        if (!cart) {
            cart = await Cart.create({ customer_id: req.user._id, items: [] });
        }

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add item to cart
// @route   POST /api/cart/items
// @access  Private
exports.addItem = async (req, res, next) => {
    try {
        const { product_id, variant, customization, quantity } = req.body;

        // Get product to check price
        const product = await Product.findById(product_id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        let cart = await Cart.findOne({ customer_id: req.user._id });

        if (!cart) {
            cart = await Cart.create({ customer_id: req.user._id, items: [] });
        }

        // Check if item already exists in cart
        const existingItemIndex = cart.items.findIndex(
            (item) =>
                item.product_id.toString() === product_id &&
                item.variant?.sku === variant?.sku
        );

        if (existingItemIndex > -1) {
            // Update quantity
            cart.items[existingItemIndex].quantity += quantity || 1;
        } else {
            // Add new item
            cart.items.push({
                product_id,
                variant,
                customization,
                quantity: quantity || 1,
                unit_price: product.pricing.final_price,
            });
        }

        await cart.save();
        await cart.populate('items.product_id');

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update cart item
// @route   PUT /api/cart/items/:itemId
// @access  Private
exports.updateItem = async (req, res, next) => {
    try {
        const { quantity } = req.body;

        const cart = await Cart.findOne({ customer_id: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found',
            });
        }

        const item = cart.items.id(req.params.itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Item not found in cart',
            });
        }

        item.quantity = quantity;
        await cart.save();
        await cart.populate('items.product_id');

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:itemId
// @access  Private
exports.removeItem = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ customer_id: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found',
            });
        }

        cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);

        await cart.save();
        await cart.populate('items.product_id');

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Apply discount code
// @route   POST /api/cart/discount
// @access  Private
exports.applyDiscount = async (req, res, next) => {
    try {
        const { code } = req.body;

        // Simple discount code validation (in real app, check database)
        const discountCodes = {
            SAVE10: { type: 'percentage', amount: 10 },
            SAVE20: { type: 'percentage', amount: 20 },
            FLAT500: { type: 'fixed', amount: 500 },
        };

        const discount = discountCodes[code];

        if (!discount) {
            return res.status(400).json({
                success: false,
                message: 'Invalid discount code',
            });
        }

        const cart = await Cart.findOne({ customer_id: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found',
            });
        }

        cart.discount = {
            code,
            type: discount.type,
            amount: discount.amount,
            valid: true,
        };

        await cart.save();
        await cart.populate('items.product_id');

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Remove discount code
// @route   DELETE /api/cart/discount
// @access  Private
exports.removeDiscount = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ customer_id: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found',
            });
        }

        cart.discount = {};
        await cart.save();
        await cart.populate('items.product_id');

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ customer_id: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found',
            });
        }

        cart.items = [];
        cart.discount = {};
        await cart.save();

        res.status(200).json({
            success: true,
            data: cart,
        });
    } catch (error) {
        next(error);
    }
};
