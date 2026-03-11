const express = require('express');
const {
    getCategories,
    getCategoryBySlug,
    createCategory,
    updateCategory,
} = require('../controllers/categoryController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/').get(getCategories).post(protect, createCategory);

router.get('/:slug', getCategoryBySlug);

router.put('/:id', protect, updateCategory);

module.exports = router;
