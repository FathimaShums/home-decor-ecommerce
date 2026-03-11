const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const mongoose = require('mongoose');

/**
 * 1. BEST SELLERS AGGREGATION
 * Groups orders by product and calculates sales metrics
 */
async function getBestSellers(limit = 10) {
    return await Order.aggregate([
        { $unwind: '$items' },
        {
            $group: {
                _id: '$items.product_id',
                total_quantity_sold: { $sum: '$items.quantity' },
                total_revenue: { $sum: '$items.subtotal' },
                order_count: { $sum: 1 },
            },
        },
        {
            $lookup: {
                from: 'products',
                localField: '_id',
                foreignField: '_id',
                as: 'product',
            },
        },
        { $unwind: '$product' },
        { $sort: { total_quantity_sold: -1 } },
        { $limit: limit },
        {
            $project: {
                product_id: '$_id',
                product_name: '$product.name',
                category: '$product.category',
                total_sold: '$total_quantity_sold',
                revenue: '$total_revenue',
                average_order_value: { $divide: ['$total_revenue', '$order_count'] },
                image: { $arrayElemAt: ['$product.images', 0] },
            },
        },
    ]);
}

/**
 * 2. REVENUE BY CATEGORY AND TIME
 * Aggregates revenue by category and time period
 */
async function getRevenueByCategory(startDate, endDate) {
    return await Order.aggregate([
        {
            $match: {
                createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
                current_status: { $ne: 'cancelled' },
            },
        },
        { $unwind: '$items' },
        {
            $lookup: {
                from: 'products',
                localField: 'items.product_id',
                foreignField: '_id',
                as: 'product',
            },
        },
        { $unwind: '$product' },
        {
            $group: {
                _id: {
                    category: '$product.category',
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                },
                revenue: { $sum: '$items.subtotal' },
                order_count: { $sum: 1 },
                units_sold: { $sum: '$items.quantity' },
            },
        },
        { $sort: { '_id.year': -1, '_id.month': -1, revenue: -1 } },
        {
            $project: {
                _id: 0,
                category: '$_id.category',
                year: '$_id.year',
                month: '$_id.month',
                revenue: 1,
                order_count: 1,
                units_sold: 1,
            },
        },
    ]);
}

/**
 * 3. CUSTOMER LIFETIME VALUE
 * Calculates total value and metrics for each customer
 */
async function getCustomerLifetimeValue(limit = 100) {
    return await Customer.aggregate([
        {
            $lookup: {
                from: 'orders',
                localField: '_id',
                foreignField: 'customer_id',
                as: 'orders',
            },
        },
        {
            $project: {
                email: 1,
                name: { $concat: ['$profile.first_name', ' ', '$profile.last_name'] },
                total_orders: { $size: '$orders' },
                lifetime_value: { $sum: '$orders.pricing.total' },
                average_order_value: {
                    $cond: {
                        if: { $gt: [{ $size: '$orders' }, 0] },
                        then: { $divide: [{ $sum: '$orders.pricing.total' }, { $size: '$orders' }] },
                        else: 0,
                    },
                },
                first_purchase: { $min: '$orders.createdAt' },
                last_purchase: { $max: '$orders.createdAt' },
            },
        },
        { $match: { total_orders: { $gt: 0 } } },
        { $sort: { lifetime_value: -1 } },
        { $limit: limit },
    ]);
}

/**
 * 4. LOW STOCK ALERTS
 * Finds products with stock below threshold
 */
async function getLowStockProducts() {
    return await Product.aggregate([
        {
            $match: {
                $expr: { $lte: ['$stock.total_quantity', '$stock.low_stock_threshold'] },
                status: 'active',
            },
        },
        {
            $project: {
                name: 1,
                category: 1,
                current_stock: '$stock.total_quantity',
                threshold: '$stock.low_stock_threshold',
                stock_deficit: { $subtract: ['$stock.low_stock_threshold', '$stock.total_quantity'] },
                reorder_priority: {
                    $cond: {
                        if: { $eq: ['$stock.total_quantity', 0] },
                        then: 'URGENT',
                        else: 'MEDIUM',
                    },
                },
                image: { $arrayElemAt: ['$images', 0] },
            },
        },
        { $sort: { current_stock: 1 } },
    ]);
}

/**
 * 5. PRODUCT PERFORMANCE METRICS
 * Combines sales data and reviews to calculate performance score
 */
async function getProductPerformance() {
    return await Product.aggregate([
        {
            $lookup: {
                from: 'orders',
                let: { product_id: '$_id' },
                pipeline: [
                    { $unwind: '$items' },
                    { $match: { $expr: { $eq: ['$items.product_id', '$$product_id'] } } },
                    {
                        $group: {
                            _id: null,
                            total_sold: { $sum: '$items.quantity' },
                            total_revenue: { $sum: '$items.subtotal' },
                        },
                    },
                ],
                as: 'sales_data',
            },
        },
        {
            $lookup: {
                from: 'reviews',
                localField: '_id',
                foreignField: 'product_id',
                as: 'reviews',
            },
        },
        {
            $project: {
                name: 1,
                category: 1,
                current_stock: '$stock.total_quantity',
                units_sold: { $ifNull: [{ $first: '$sales_data.total_sold' }, 0] },
                revenue: { $ifNull: [{ $first: '$sales_data.total_revenue' }, 0] },
                review_count: { $size: '$reviews' },
                average_rating: { $ifNull: [{ $avg: '$reviews.rating' }, 0] },
                performance_score: {
                    $add: [
                        { $multiply: [{ $ifNull: [{ $first: '$sales_data.total_sold' }, 0] }, 0.4] },
                        { $multiply: [{ $ifNull: [{ $avg: '$reviews.rating' }, 0] }, 20] },
                        { $multiply: [{ $size: '$reviews' }, 0.5] },
                    ],
                },
                image: { $arrayElemAt: ['$images', 0] },
            },
        },
        { $sort: { performance_score: -1 } },
    ]);
}

/**
 * 6. CUSTOMER PURCHASE PATTERNS
 * Analyzes customer buying behavior by category
 */
async function getCustomerPurchasePatterns() {
    return await Customer.aggregate([
        {
            $lookup: {
                from: 'orders',
                localField: '_id',
                foreignField: 'customer_id',
                as: 'orders',
            },
        },
        { $unwind: '$orders' },
        { $unwind: '$orders.items' },
        {
            $lookup: {
                from: 'products',
                localField: 'orders.items.product_id',
                foreignField: '_id',
                as: 'product',
            },
        },
        { $unwind: '$product' },
        {
            $group: {
                _id: {
                    customer_id: '$_id',
                    category: '$product.category',
                },
                purchase_count: { $sum: 1 },
                total_spent: { $sum: '$orders.items.subtotal' },
                avg_price_paid: { $avg: '$orders.items.unit_price' },
            },
        },
        {
            $group: {
                _id: '$_id.customer_id',
                categories: {
                    $push: {
                        category: '$_id.category',
                        purchases: '$purchase_count',
                        spent: '$total_spent',
                    },
                },
                total_categories: { $sum: 1 },
            },
        },
        {
            $lookup: {
                from: 'customers',
                localField: '_id',
                foreignField: '_id',
                as: 'customer',
            },
        },
        { $unwind: '$customer' },
        {
            $project: {
                email: '$customer.email',
                name: {
                    $concat: ['$customer.profile.first_name', ' ', '$customer.profile.last_name'],
                },
                favorite_categories: {
                    $slice: [{ $sortArray: { input: '$categories', sortBy: { purchases: -1 } } }, 3],
                },
                category_diversity: '$total_categories',
            },
        },
    ]);
}

/**
 * 7. PERSONALIZED RECOMMENDATIONS
 * Recommends products based on customer history and preferences
 */
async function getPersonalizedRecommendations(customerId, limit = 10) {
    const customerObjectId = new mongoose.Types.ObjectId(customerId);

    return await Customer.aggregate([
        { $match: { _id: customerObjectId } },
        {
            $lookup: {
                from: 'orders',
                localField: '_id',
                foreignField: 'customer_id',
                as: 'past_orders',
            },
        },
        { $unwind: { path: '$past_orders', preserveNullAndEmptyArrays: true } },
        { $unwind: { path: '$past_orders.items', preserveNullAndEmptyArrays: true } },
        {
            $group: {
                _id: '$_id',
                purchased_products: { $addToSet: '$past_orders.items.product_id' },
                browsed_products: { $first: '$browse_history.product_id' },
                preferred_categories: { $first: '$preferences.preferred_styles' },
            },
        },
        {
            $lookup: {
                from: 'products',
                let: {
                    purchased: '$purchased_products',
                    browsed: '$browsed_products',
                    categories: '$preferred_categories',
                },
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $and: [
                                    { $not: { $in: ['$_id', { $ifNull: ['$$purchased', []] }] } },
                                    { $eq: ['$status', 'active'] },
                                    { $gt: ['$stock.total_quantity', 0] },
                                ],
                            },
                        },
                    },
                    {
                        $addFields: {
                            recommendation_score: {
                                $add: [
                                    {
                                        $cond: [
                                            { $in: ['$attributes.style', { $ifNull: ['$$categories', []] }] },
                                            30,
                                            0,
                                        ],
                                    },
                                    { $multiply: ['$rating.average', 10] },
                                    { $cond: ['$best_seller', 20, 0] },
                                    { $cond: ['$featured', 15, 0] },
                                ],
                            },
                        },
                    },
                    { $sort: { recommendation_score: -1 } },
                    { $limit: limit },
                    {
                        $project: {
                            name: 1,
                            category: 1,
                            'pricing.final_price': 1,
                            'rating.average': 1,
                            images: 1,
                            recommendation_score: 1,
                        },
                    },
                ],
                as: 'recommendations',
            },
        },
        { $project: { recommendations: 1 } },
    ]);
}

/**
 * 8. SALES TRENDS OVER TIME
 * Analyzes daily sales trends over a period
 */
async function getSalesTrends(startDate, endDate) {
    return await Order.aggregate([
        {
            $match: {
                createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
                current_status: { $ne: 'cancelled' },
            },
        },
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                    day: { $dayOfMonth: '$createdAt' },
                },
                total_orders: { $sum: 1 },
                total_revenue: { $sum: '$pricing.total' },
                average_order_value: { $avg: '$pricing.total' },
            },
        },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
        {
            $project: {
                _id: 0,
                date: {
                    $dateFromParts: {
                        year: '$_id.year',
                        month: '$_id.month',
                        day: '$_id.day',
                    },
                },
                total_orders: 1,
                total_revenue: 1,
                average_order_value: 1,
            },
        },
    ]);
}

module.exports = {
    getBestSellers,
    getRevenueByCategory,
    getCustomerLifetimeValue,
    getLowStockProducts,
    getProductPerformance,
    getCustomerPurchasePatterns,
    getPersonalizedRecommendations,
    getSalesTrends,
};
