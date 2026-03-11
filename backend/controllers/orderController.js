const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

// @desc    Create new order from cart
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
    try {
        const { shipping_address, billing_address, payment_method, guest_info, items, pricing } = req.body;

        let cartItems = [];
        let orderPricing = {};
        let customerId = null;
        let customerSnapshot = {};

        // Check if user is authenticated (req.user populated by middleware)
        if (req.user) {
            customerId = req.user._id;

            // Get customer cart from DB
            const cart = await Cart.findOne({ customer_id: req.user._id }).populate('items.product_id');

            if (!cart || cart.items.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Cart is empty',
                });
            }

            // Create customer snapshot from user profile
            customerSnapshot = {
                email: req.user.email,
                name: `${req.user.profile.first_name} ${req.user.profile.last_name}`,
                phone: req.user.profile.phone,
            };

            // Map DB cart items to order items
            cartItems = cart.items.map((item) => ({
                product_id: item.product_id._id,
                product_snapshot: {
                    name: item.product_id.name,
                    category: item.product_id.category,
                    images: item.product_id.images,
                    attributes: item.product_id.attributes,
                },
                variant: item.variant,
                customization: item.customization,
                quantity: item.quantity,
                unit_price: item.unit_price,
                subtotal: (item.unit_price * item.quantity),
            }));

            orderPricing = {
                subtotal: cart.summary.estimated_total, // Simplified for now
                discount: cart.discount?.valid ? cart.discount : undefined,
                tax: 0, // Should calc properly
                shipping: 0,
                total: cart.summary.estimated_total,
            };

            // Clear DB cart after order
            cart.items = [];
            cart.status = 'converted';
            await cart.save();

        } else {
            // Guest Checkout
            if (!guest_info || !guest_info.email || !items || items.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Guest info and items are required',
                });
            }

            customerSnapshot = {
                email: guest_info.email,
                name: guest_info.name,
                phone: guest_info.phone,
            };

            // Calculate totals and verify prices for guest items
            // In a real app, verify prices against DB here to prevent tampering
            let calculatedSubtotal = 0;

            cartItems = [];

            for (const item of items) {
                const product = await Product.findById(item.product_id._id || item.product_id);
                if (!product) continue;

                const unitAmount = product.pricing.final_price;
                calculatedSubtotal += unitAmount * item.quantity;

                cartItems.push({
                    product_id: product._id,
                    product_snapshot: {
                        name: product.name,
                        category: product.category,
                        images: product.images,
                        attributes: product.attributes,
                    },
                    variant: item.variant,
                    customization: item.customization,
                    quantity: item.quantity,
                    unit_price: unitAmount,
                    subtotal: unitAmount * item.quantity,
                });
            }

            orderPricing = {
                subtotal: calculatedSubtotal,
                tax: calculatedSubtotal * 0.08, // est tax
                shipping: 0,
                total: calculatedSubtotal * 1.08,
            };
        }

        // Create order
        const order = await Order.create({
            customer_id: customerId,
            guest_info: !customerId ? guest_info : undefined,
            customer_snapshot: customerSnapshot,
            items: cartItems,
            pricing: orderPricing,
            shipping_address,
            billing_address: billing_address || shipping_address,
            payment: {
                method: payment_method,
                status: payment_method === 'cash-on-delivery' ? 'pending' : 'completed',
            },
        });

        // Update product stock
        for (const item of cartItems) {
            await Product.findByIdAndUpdate(item.product_id, {
                $inc: { 'stock.total_quantity': -item.quantity },
            });
        }

        // Update customer analytics only if logged in
        if (customerId) {
            await Customer.findByIdAndUpdate(customerId, {
                $inc: {
                    'analytics.total_orders': 1,
                    'analytics.total_spent': order.pricing.total,
                },
                'analytics.last_purchase_date': new Date(),
            });
        }

        res.status(201).json({
            success: true,
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin/all
// @access  Private (Admin)
exports.getAllOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({})
            .populate('customer_id', 'profile.first_name profile.last_name email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all orders for customer
// @route   GET /api/orders
// @access  Private
exports.getOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ customer_id: req.user._id }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        // Make sure order belongs to user or user is admin
        const isOwner = order.customer_id && order.customer_id.toString() === req.user._id.toString();
        const isAdmin = req.user.role === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to access this order',
            });
        }

        res.status(200).json({
            success: true,
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Admin)
exports.updateOrderStatus = async (req, res, next) => {
    try {
        const { status, note } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        order.current_status = status;
        order.status_timeline.push({
            status,
            timestamp: new Date(),
            note,
            updated_by: 'admin',
        });

        if (status === 'delivered') {
            order.delivery.delivered_at = new Date();
        }

        await order.save();

        res.status(200).json({
            success: true,
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Cancel order
// @route   POST /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        // Make sure order belongs to user
        if (order.customer_id.toString() !== req.user._id.toString()) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to cancel this order',
            });
        }

        // Can only cancel if order is pending or confirmed
        if (!['pending', 'confirmed'].includes(order.current_status)) {
            return res.status(400).json({
                success: false,
                message: 'Order cannot be cancelled at this stage',
            });
        }

        order.current_status = 'cancelled';
        order.status_timeline.push({
            status: 'cancelled',
            timestamp: new Date(),
            note: 'Cancelled by customer',
        });

        await order.save();

        // Restore product stock
        for (const item of order.items) {
            await Product.findByIdAndUpdate(item.product_id, {
                $inc: { 'stock.total_quantity': item.quantity },
            });
        }

        res.status(200).json({
            success: true,
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Track order
// @route   GET /api/orders/:id/track
// @access  Private
exports.trackOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id).select('order_number current_status status_timeline delivery');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        res.status(200).json({
            success: true,
            data: order,
        });
    } catch (error) {
        next(error);
    }
};
