const express = require('express');
const {
    register,
    login,
    getProfile,
    updateProfile,
    addToWishlist,
    removeFromWishlist,
    getWishlist,
    addToBrowseHistory,
} = require('../controllers/customerController');
const { protect } = require('../middleware/auth');
const { registerValidation, loginValidation, validate } = require('../middleware/validation');

const router = express.Router();

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);

router.route('/profile').get(protect, getProfile).put(protect, updateProfile);

router.route('/wishlist').get(protect, getWishlist).post(protect, addToWishlist);

router.delete('/wishlist/:productId', protect, removeFromWishlist);

router.post('/browse-history', protect, addToBrowseHistory);

module.exports = router;
