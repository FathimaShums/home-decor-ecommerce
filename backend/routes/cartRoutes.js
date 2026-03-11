const express = require('express');
const {
    getCart,
    addItem,
    updateItem,
    removeItem,
    applyDiscount,
    removeDiscount,
    clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/').get(protect, getCart).delete(protect, clearCart);

router.route('/items').post(protect, addItem);

router.route('/items/:itemId').put(protect, updateItem).delete(protect, removeItem);

router.route('/discount').post(protect, applyDiscount).delete(protect, removeDiscount);

module.exports = router;
