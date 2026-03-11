const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const customerSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: [true, 'Please add an email'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                'Please add a valid email',
            ],
            index: true,
        },
        password: {
            type: String,
            required: [true, 'Please add a password'],
            minlength: 6,
            select: false,
        },
        role: {
            type: String,
            enum: ['customer', 'admin'],
            default: 'customer',
        },

        profile: {
            first_name: {
                type: String,
                required: [true, 'Please add first name'],
                trim: true,
            },
            last_name: {
                type: String,
                required: [true, 'Please add last name'],
                trim: true,
            },
            phone: {
                type: String,
                trim: true,
            },
            avatar: String,
        },

        // Embedded addresses
        addresses: [
            {
                type: {
                    type: String,
                    enum: ['home', 'work', 'other'],
                    default: 'home',
                },
                address_line1: {
                    type: String,
                    required: true,
                },
                address_line2: String,
                city: {
                    type: String,
                    required: true,
                },
                state: String,
                postal_code: {
                    type: String,
                    required: true,
                },
                country: {
                    type: String,
                    default: 'Sri Lanka',
                },
                is_default: {
                    type: Boolean,
                    default: false,
                },
            },
        ],

        // Denormalized analytics
        analytics: {
            total_orders: {
                type: Number,
                default: 0,
            },
            total_spent: {
                type: Number,
                default: 0,
            },
            lifetime_value: {
                type: Number,
                default: 0,
            },
            average_order_value: {
                type: Number,
                default: 0,
            },
            preferred_categories: [String],
            last_purchase_date: Date,
        },

        // Embedded wishlist
        wishlist: [
            {
                product_id: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                },
                added_at: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],

        // Embedded browse history
        browse_history: [
            {
                product_id: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                },
                viewed_at: {
                    type: Date,
                    default: Date.now,
                },
                view_duration: Number, // in seconds
            },
        ],

        preferences: {
            newsletter_subscribed: {
                type: Boolean,
                default: true,
            },
            preferred_styles: [String],
            budget_range: {
                min: Number,
                max: Number,
            },
        },

        account_status: {
            type: String,
            enum: ['active', 'suspended', 'deleted'],
            default: 'active',
        },
        email_verified: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// Hash password before saving
customerSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Method to generate JWT token
customerSchema.methods.getSignedJwtToken = function () {
    return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE,
    });
};

// Method to compare password
customerSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Limit browse history to last 50 items
customerSchema.pre('save', function (next) {
    if (this.browse_history && this.browse_history.length > 50) {
        this.browse_history = this.browse_history.slice(-50);
    }
    next();
});

module.exports = mongoose.model('Customer', customerSchema);
