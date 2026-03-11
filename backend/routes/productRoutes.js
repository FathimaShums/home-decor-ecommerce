const express = require('express');
const {
    createProduct,
    getProducts,
    getProduct,
    updateProduct,
    deleteProduct,
    searchProducts,
    getFeaturedProducts,
    getBestSellers,
    updateStock,
    getLowStockProducts,
} = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const { productValidation, validate } = require('../middleware/validation');

const router = express.Router();

router.route('/').get(getProducts).post(protect, productValidation, validate, createProduct);

router.get('/search', searchProducts);
router.get('/featured', getFeaturedProducts);
router.get('/best-sellers', getBestSellers);
router.get('/low-stock', protect, getLowStockProducts);

router
    .route('/:id')
    .get(getProduct)
    .put(protect, updateProduct)
    .delete(protect, deleteProduct);

router.post('/:id/stock', protect, updateStock);

module.exports = router;
