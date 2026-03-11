const express = require('express');
const {
    createOrder,
    getOrders,
    getAllOrders,
    getOrder,
    updateOrderStatus,
    cancelOrder,
    trackOrder,
} = require('../controllers/orderController');
const { protect, optional, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/').post(optional, createOrder).get(protect, getOrders);

router.get('/admin/all', protect, authorize('admin'), getAllOrders);

router.get('/:id', protect, getOrder);

router.put('/:id/status', protect, authorize('admin'), updateOrderStatus);

router.post('/:id/cancel', protect, cancelOrder);

router.get('/:id/track', protect, trackOrder);

module.exports = router;
