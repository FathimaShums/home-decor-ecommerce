const Review = require('../models/Review');
const Product = require('../models/Product');

// @desc    Create a new review
// @route   POST /api/reviews
// @access  Private
exports.createReview = async (req, res, next) => {
    try {
        const { product_id, order_id, rating, title, comment, images } = req.body;

        // Check if user already reviewed this product
        const existingReview = await Review.findOne({
            product_id,
            customer_id: req.user._id,
        });

        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: 'You have already reviewed this product',
            });
        }

        const review = await Review.create({
            product_id,
            customer_id: req.user._id,
            order_id,
            rating,
            title,
            comment,
            images: images || [],
        });

        // Update product rating
        await updateProductRating(product_id);

        res.status(201).json({
            success: true,
            data: review,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
exports.getProductReviews = async (req, res, next) => {
    try {
        const { sort } = req.query;

        let sortOption = { createdAt: -1 };

        if (sort === 'helpful') {
            sortOption = { 'helpful.count': -1 };
        } else if (sort === 'rating-high') {
            sortOption = { rating: -1 };
        } else if (sort === 'rating-low') {
            sortOption = { rating: 1 };
        }

        const reviews = await Review.find({
            product_id: req.params.productId,
            status: 'approved',
        })
            .sort(sortOption)
            .populate('customer_id', 'profile.first_name profile.last_name profile.avatar');

        res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Mark review as helpful
// @route   PUT /api/reviews/:id/helpful
// @access  Private
exports.markHelpful = async (req, res, next) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found',
            });
        }

        // Check if user already voted
        const alreadyVoted = review.helpful.voters.some(
            (voter) => voter.toString() === req.user._id.toString()
        );

        if (alreadyVoted) {
            // Remove vote
            review.helpful.voters = review.helpful.voters.filter(
                (voter) => voter.toString() !== req.user._id.toString()
            );
            review.helpful.count -= 1;
        } else {
            // Add vote
            review.helpful.voters.push(req.user._id);
            review.helpful.count += 1;
        }

        await review.save();

        res.status(200).json({
            success: true,
            data: review,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
exports.updateReview = async (req, res, next) => {
    try {
        let review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found',
            });
        }

        // Make sure review belongs to user
        if (review.customer_id.toString() !== req.user._id.toString()) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to update this review',
            });
        }

        const { rating, title, comment } = req.body;

        review.rating = rating || review.rating;
        review.title = title || review.title;
        review.comment = comment || review.comment;

        await review.save();

        // Update product rating
        await updateProductRating(review.product_id);

        res.status(200).json({
            success: true,
            data: review,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
exports.deleteReview = async (req, res, next) => {
    try {
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found',
            });
        }

        // Make sure review belongs to user
        if (review.customer_id.toString() !== req.user._id.toString()) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to delete this review',
            });
        }

        const productId = review.product_id;
        await review.deleteOne();

        // Update product rating
        await updateProductRating(productId);

        res.status(200).json({
            success: true,
            message: 'Review deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};

// Helper function to update product rating
async function updateProductRating(productId) {
    const reviews = await Review.find({ product_id: productId, status: 'approved' });

    const product = await Product.findById(productId);

    if (reviews.length === 0) {
        product.rating.average = 0;
        product.rating.count = 0;
    } else {
        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        product.rating.average = totalRating / reviews.length;
        product.rating.count = reviews.length;
    }

    await product.save();
}
