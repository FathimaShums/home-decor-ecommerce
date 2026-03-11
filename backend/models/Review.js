const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
    {
        product_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true,
            index: true,
        },
        customer_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Customer',
            required: true,
            index: true,
        },
        order_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Order',
        },

        rating: {
            type: Number,
            required: [true, 'Please add a rating'],
            min: 1,
            max: 5,
        },
        title: {
            type: String,
            required: [true, 'Please add a title'],
            trim: true,
            maxlength: [100, 'Title cannot be more than 100 characters'],
        },
        comment: {
            type: String,
            required: [true, 'Please add a comment'],
            maxlength: [1000, 'Comment cannot be more than 1000 characters'],
        },

        images: [
            {
                url: String,
                caption: String,
            },
        ],

        // Embedded helpful votes
        helpful: {
            count: {
                type: Number,
                default: 0,
            },
            voters: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Customer',
                },
            ],
        },

        verified_purchase: {
            type: Boolean,
            default: false,
        },

        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'approved',
        },
        moderation_note: String,

        // Embedded response
        response: {
            text: String,
            responded_by: String,
            responded_at: Date,
        },
    },
    {
        timestamps: true,
    }
);

// Compound index for product reviews
reviewSchema.index({ product_id: 1, createdAt: -1 });

// Verify purchase if order_id is present
reviewSchema.pre('save', function (next) {
    if (this.order_id) {
        this.verified_purchase = true;
    }
    next();
});

module.exports = mongoose.model('Review', reviewSchema);
