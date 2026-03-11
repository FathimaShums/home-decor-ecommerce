const { body, validationResult } = require('express-validator');

// Validation middleware to check for errors
exports.validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
};

// Product validation rules
exports.productValidation = [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category').isIn(['furniture', 'lighting', 'wall-art', 'textiles', 'decorative']).withMessage('Invalid category'),
    body('pricing.base_price').isNumeric().withMessage('Base price must be a number'),
];

// Customer registration validation
exports.registerValidation = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('profile.first_name').trim().notEmpty().withMessage('First name is required'),
    body('profile.last_name').trim().notEmpty().withMessage('Last name is required'),
];

// Customer login validation
exports.loginValidation = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
];

// Review validation
exports.reviewValidation = [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('title').trim().notEmpty().withMessage('Review title is required'),
    body('comment').trim().notEmpty().withMessage('Review comment is required'),
];

module.exports = exports;
