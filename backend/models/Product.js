const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please add a product name'],
            trim: true,
            maxlength: [200, 'Name cannot be more than 200 characters'],
        },
        slug: {
            type: String,
            unique: true,
            lowercase: true,
            index: true,
        },
        description: {
            type: String,
            required: [true, 'Please add a description'],
            maxlength: [2000, 'Description cannot be more than 2000 characters'],
        },
        category: {
            type: String,
            required: [true, 'Please select a category'],
            enum: ['furniture', 'lighting', 'wall-art', 'textiles', 'decorative'],
            index: true,
        },
        subcategory: {
            type: String,
            trim: true,
        },

        // Flexible attributes - varies by product type
        attributes: {
            // For furniture
            dimensions: {
                length: Number,
                width: Number,
                height: Number,
                unit: {
                    type: String,
                    enum: ['cm', 'inch', 'm'],
                    default: 'cm',
                },
            },
            weight: Number,
            material: String,
            color: [String],
            assembly_required: Boolean,

            // For lighting
            wattage: Number,
            bulb_type: String,
            light_color: String,
            dimmable: Boolean,

            // For wall art
            art_type: String,
            frame_included: Boolean,
            orientation: {
                type: String,
                enum: ['portrait', 'landscape', 'square'],
            },

            // For textiles
            fabric: String,
            thread_count: Number,
            care_instructions: String,

            // Common attributes
            style: String,
            room_type: [String],
        },

        // Product variants
        variants: [
            {
                sku: {
                    type: String,
                    required: true,
                    unique: true,
                },
                option_type: {
                    type: String,
                    enum: ['color', 'size', 'material', 'finish'],
                },
                option_value: String,
                price_modifier: {
                    type: Number,
                    default: 0,
                },
                stock_quantity: {
                    type: Number,
                    required: true,
                    min: 0,
                    default: 0,
                },
                images: [String],
            },
        ],

        // Personalization options
        customization: {
            available: {
                type: Boolean,
                default: false,
            },
            options: [
                {
                    type: {
                        type: String,
                        enum: ['engraving', 'custom-color', 'custom-size', 'monogram'],
                    },
                    description: String,
                    price_modifier: {
                        type: Number,
                        default: 0,
                    },
                    max_characters: Number,
                },
            ],
        },

        brand: {
            type: String,
            trim: true,
        },
        images: {
            type: [String],
            required: [true, 'Please add at least one image'],
        },
        thumbnail: String,

        stock: {
            total_quantity: {
                type: Number,
                required: true,
                min: 0,
                default: 0,
            },
            low_stock_threshold: {
                type: Number,
                default: 10,
            },
            status: {
                type: String,
                enum: ['in-stock', 'low-stock', 'out-of-stock'],
                default: 'in-stock',
            },
        },

        pricing: {
            base_price: {
                type: Number,
                required: [true, 'Please add a price'],
                min: 0,
            },
            discount_percentage: {
                type: Number,
                min: 0,
                max: 100,
                default: 0,
            },
            final_price: Number,
            currency: {
                type: String,
                default: 'LKR',
            },
        },

        rating: {
            average: {
                type: Number,
                min: 0,
                max: 5,
                default: 0,
            },
            count: {
                type: Number,
                default: 0,
            },
        },

        tags: {
            type: [String],
            index: true,
        },
        featured: {
            type: Boolean,
            default: false,
        },
        best_seller: {
            type: Boolean,
            default: false,
        },
        new_arrival: {
            type: Boolean,
            default: false,
        },
        status: {
            type: String,
            enum: ['active', 'inactive', 'discontinued'],
            default: 'active',
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

// Pre-save middleware to generate slug
productSchema.pre('save', function (next) {
    if (this.isModified('name')) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }
    next();
});

// Pre-save middleware to calculate final price
productSchema.pre('save', function (next) {
    if (this.pricing.base_price !== undefined) {
        const discount = (this.pricing.base_price * this.pricing.discount_percentage) / 100;
        this.pricing.final_price = this.pricing.base_price - discount;
    }

    // Update stock status
    if (this.stock.total_quantity === 0) {
        this.stock.status = 'out-of-stock';
    } else if (this.stock.total_quantity <= this.stock.low_stock_threshold) {
        this.stock.status = 'low-stock';
    } else {
        this.stock.status = 'in-stock';
    }

    // Auto-set new_arrival for products within 3 weeks (21 days)
    const threeWeeksInMs = 21 * 24 * 60 * 60 * 1000;
    const productAge = Date.now() - this.createdAt.getTime();
    this.new_arrival = productAge < threeWeeksInMs;

    next();
});

// Index for text search
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);
