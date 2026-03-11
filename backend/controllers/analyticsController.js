const {
    getBestSellers,
    getRevenueByCategory,
    getCustomerLifetimeValue,
    getLowStockProducts,
    getProductPerformance,
    getCustomerPurchasePatterns,
    getPersonalizedRecommendations,
    getSalesTrends,
} = require('../utils/aggregations');

// @desc    Get best selling products
// @route   GET /api/analytics/best-sellers
// @access  Private/Public
exports.getBestSellersData = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const data = await getBestSellers(limit);

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get revenue by category
// @route   GET /api/analytics/revenue
// @access  Private
exports.getRevenueData = async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;

        // Default to last 90 days
        const end = endDate ? new Date(endDate) : new Date();
        const start = startDate ? new Date(startDate) : new Date(end.getTime() - 90 * 24 * 60 * 60 * 1000);

        const data = await getRevenueByCategory(start, end);

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get customer lifetime value
// @route   GET /api/analytics/customers/lifetime-value
// @access  Private
exports.getCustomerLTV = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const data = await getCustomerLifetimeValue(limit);

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get product performance metrics
// @route   GET /api/analytics/products/performance
// @access  Private
exports.getProductPerformanceData = async (req, res, next) => {
    try {
        const data = await getProductPerformance();

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get low stock alerts
// @route   GET /api/analytics/inventory/low-stock
// @access  Private
exports.getLowStockAlerts = async (req, res, next) => {
    try {
        const data = await getLowStockProducts();

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get sales trends
// @route   GET /api/analytics/sales-trends
// @access  Private
exports.getSalesTrendsData = async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;

        // Default to last 30 days
        const end = endDate ? new Date(endDate) : new Date();
        const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

        const data = await getSalesTrends(start, end);

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get category performance
// @route   GET /api/analytics/category-performance
// @access  Private
exports.getCategoryPerformanceData = async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;

        const end = endDate ? new Date(endDate) : new Date();
        const start = startDate ? new Date(startDate) : new Date(end.getTime() - 90 * 24 * 60 * 60 * 1000);

        const data = await getRevenueByCategory(start, end);

        // Aggregate by category only (sum across all months)
        const categoryData = data.reduce((acc, item) => {
            const existing = acc.find((cat) => cat.category === item.category);
            if (existing) {
                existing.revenue += item.revenue;
                existing.order_count += item.order_count;
                existing.units_sold += item.units_sold;
            } else {
                acc.push({
                    category: item.category,
                    revenue: item.revenue,
                    order_count: item.order_count,
                    units_sold: item.units_sold,
                });
            }
            return acc;
        }, []);

        res.status(200).json({
            success: true,
            data: categoryData,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get customer segments
// @route   GET /api/analytics/customer-segments
// @access  Private
exports.getCustomerSegments = async (req, res, next) => {
    try {
        const data = await getCustomerPurchasePatterns();

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get personalized recommendations for customer
// @route   GET /api/analytics/recommendations/:customerId
// @access  Private
exports.getRecommendations = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const data = await getPersonalizedRecommendations(req.params.customerId, limit);

        res.status(200).json({
            success: true,
            data: data[0]?.recommendations || [],
        });
    } catch (error) {
        next(error);
    }
};
