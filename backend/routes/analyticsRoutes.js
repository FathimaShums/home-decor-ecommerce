const express = require('express');
const {
    getBestSellersData,
    getRevenueData,
    getCustomerLTV,
    getProductPerformanceData,
    getLowStockAlerts,
    getSalesTrendsData,
    getCategoryPerformanceData,
    getCustomerSegments,
    getRecommendations,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All analytics endpoints
router.get('/best-sellers', getBestSellersData);
router.get('/revenue', protect, getRevenueData);
router.get('/customers/lifetime-value', protect, getCustomerLTV);
router.get('/products/performance', protect, getProductPerformanceData);
router.get('/inventory/low-stock', protect, getLowStockAlerts);
router.get('/sales-trends', protect, getSalesTrendsData);
router.get('/category-performance', protect, getCategoryPerformanceData);
router.get('/customer-segments', protect, getCustomerSegments);
router.get('/recommendations/:customerId', protect, getRecommendations);

module.exports = router;
