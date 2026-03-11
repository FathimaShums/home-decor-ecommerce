const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
    {
        order_number: {
            type: String,
            unique: true,
            index: true,
        },
        customer_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Customer',
            required: false,
            index: true,
        },

        // Guest info (if no customer_id)
        guest_info: {
            email: {
                type: String,
                validate: {
                    validator: function (v) {
                        // Email is required if customer_id is not present
                        return this.customer_id || (v && v.length > 0);
                    },
                    message: 'Email is required for guest orders',
                },
            },
            name: String,
            phone: String,
        },

        // Denormalized customer snapshot
        customer_snapshot: {
            email: String,
            name: String,
            phone: String,
        },

        // Embedded order items with product snapshots
        items: [
            {
                product_id: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                },
                product_snapshot: {
                    name: String,
                    category: String,
                    images: [String],
                    attributes: mongoose.Schema.Types.Mixed,
                },
                variant: {
                    sku: String,
                    option_type: String,
                    option_value: String,
                },
                customization: {
                    type: String,
                    details: String,
                    price: Number,
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: 1,
                },
                unit_price: {
                    type: Number,
                    required: true,
                },
                subtotal: {
                    type: Number,
                    required: true,
                },
            },
        ],

        pricing: {
            subtotal: {
                type: Number,
                required: true,
            },
            discount: {
                code: String,
                type: {
                    type: String,
                    enum: ['percentage', 'fixed'],
                },
                amount: {
                    type: Number,
                    default: 0,
                },
            },
            tax: {
                type: Number,
                default: 0,
            },
            shipping: {
                type: Number,
                default: 0,
            },
            total: {
                type: Number,
                required: true,
            },
            currency: {
                type: String,
                default: 'LKR',
            },
        },

        shipping_address: {
            address_line1: String,
            address_line2: String,
            city: String,
            state: String,
            postal_code: String,
            country: String,
        },

        billing_address: {
            address_line1: String,
            address_line2: String,
            city: String,
            state: String,
            postal_code: String,
            country: String,
        },

        // Embedded status timeline
        status_timeline: [
            {
                status: {
                    type: String,
                    enum: [
                        'pending',
                        'confirmed',
                        'processing',
                        'shipped',
                        'delivered',
                        'cancelled',
                        'refunded',
                    ],
                },
                timestamp: {
                    type: Date,
                    default: Date.now,
                },
                note: String,
                updated_by: String,
            },
        ],

        current_status: {
            type: String,
            enum: [
                'pending',
                'confirmed',
                'processing',
                'shipped',
                'delivered',
                'cancelled',
                'refunded',
            ],
            default: 'pending',
            index: true,
        },

        payment: {
            method: {
                type: String,
                enum: ['credit-card', 'debit-card', 'paypal', 'cash-on-delivery'],
                required: true,
            },
            status: {
                type: String,
                enum: ['pending', 'completed', 'failed', 'refunded'],
                default: 'pending',
            },
            transaction_id: String,
            paid_at: Date,
        },

        delivery: {
            tracking_number: String,
            carrier: String,
            estimated_delivery: Date,
            delivered_at: Date,
        },

        notes: String,
    },
    {
        timestamps: true,
    }
);

// Generate order number before saving
orderSchema.pre('save', async function (next) {
    if (!this.order_number) {
        // Generate order number like ORD-20260111-0001
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');

        const count = await this.constructor.countDocuments({
            createdAt: {
                $gte: new Date(date.setHours(0, 0, 0, 0)),
                $lt: new Date(date.setHours(23, 59, 59, 999)),
            },
        });

        this.order_number = `ORD-${dateStr}-${String(count + 1).padStart(4, '0')}`;
    }
    next();
});

// Add initial status to timeline if not present
orderSchema.pre('save', function (next) {
    if (this.isNew && this.status_timeline.length === 0) {
        this.status_timeline.push({
            status: 'pending',
            timestamp: new Date(),
            note: 'Order placed',
        });
    }
    next();
});

module.exports = mongoose.model('Order', orderSchema);
