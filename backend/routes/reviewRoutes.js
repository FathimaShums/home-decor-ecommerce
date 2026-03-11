const express = require('express');
const {
    createReview,
    getProductReviews,
    markHelpful,
    updateReview,
    deleteReview,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const { reviewValidation, validate } = require('../middleware/validation');

const router = express.Router();

router.post('/', protect, reviewValidation, validate, createReview);

router.get('/product/:productId', getProductReviews);

router.put('/:id/helpful', protect, markHelpful);

router.route('/:id').put(protect, updateReview).delete(protect, deleteReview);

module.exports = router;
