const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema(
    {
        customer_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Customer',
            required: true,
            unique: true,
            index: true,
        },

        items: [
            {
                product_id: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                    required: true,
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
                    default: 1,
                },
                unit_price: {
                    type: Number,
                    required: true,
                },
                subtotal: Number,
                added_at: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],

        discount: {
            code: String,
            type: {
                type: String,
                enum: ['percentage', 'fixed'],
            },
            amount: Number,
            valid: {
                type: Boolean,
                default: false,
            },
        },

        summary: {
            subtotal: {
                type: Number,
                default: 0,
            },
            discount_amount: {
                type: Number,
                default: 0,
            },
            estimated_tax: {
                type: Number,
                default: 0,
            },
            estimated_total: {
                type: Number,
                default: 0,
            },
        },

        last_activity: {
            type: Date,
            default: Date.now,
        },
        expires_at: Date,
        status: {
            type: String,
            enum: ['active', 'converted', 'abandoned'],
            default: 'active',
        },
    },
    {
        timestamps: true,
    }
);

// Calculate item subtotals and cart summary before saving
cartSchema.pre('save', function (next) {
    // Calculate subtotal for each item
    this.items.forEach((item) => {
        let itemTotal = item.unit_price * item.quantity;
        if (item.customization && item.customization.price) {
            itemTotal += item.customization.price * item.quantity;
        }
        item.subtotal = itemTotal;
    });

    // Calculate cart subtotal
    this.summary.subtotal = this.items.reduce((sum, item) => sum + item.subtotal, 0);

    // Calculate discount amount
    if (this.discount && this.discount.valid) {
        if (this.discount.type === 'percentage') {
            this.summary.discount_amount = (this.summary.subtotal * this.discount.amount) / 100;
        } else {
            this.summary.discount_amount = this.discount.amount;
        }
    } else {
        this.summary.discount_amount = 0;
    }

    // Calculate estimated tax (8% for Sri Lanka)
    const taxableAmount = this.summary.subtotal - this.summary.discount_amount;
    this.summary.estimated_tax = taxableAmount * 0.08;

    // Calculate estimated total
    this.summary.estimated_total =
        this.summary.subtotal - this.summary.discount_amount + this.summary.estimated_tax;

    // Update last activity
    this.last_activity = new Date();

    // Set expiration (30 days from now)
    if (!this.expires_at) {
        this.expires_at = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }

    next();
});

// TTL index to auto-delete abandoned carts after expiration
cartSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Cart', cartSchema);
