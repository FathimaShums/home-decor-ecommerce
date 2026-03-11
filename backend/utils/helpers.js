/**
 * Helper utilities for the application
 */

/**
 * Generate slugfrom string
 */
const slugify = (text) => {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, '')
        .replace(/--+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
};

/**
 * Format price for display
 */
const formatPrice = (price, currency = 'LKR') => {
    return new Intl.NumberFormat('en-LK', {
        style: 'currency',
        currency: currency,
    }).format(price);
};

/**
 * Calculate pagination
 */
const getPagination = (page, limit) => {
    const currentPage = parseInt(page, 10) || 1;
    const perPage = parseInt(limit, 10) || 10;
    const skip = (currentPage - 1) * perPage;

    return { skip, limit: perPage, page: currentPage };
};

/**
 * Generate order number
 */
const generateOrderNumber = (count) => {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    return `ORD-${dateStr}-${String(count + 1).padStart(4, '0')}`;
};

/**
 * Calculate estimated delivery date
 */
const calculateEstimatedDelivery = (daysToAdd = 7) => {
    const date = new Date();
    date.setDate(date.getDate() + daysToAdd);
    return date;
};

module.exports = {
    slugify,
    formatPrice,
    getPagination,
    generateOrderNumber,
    calculateEstimatedDelivery,
};
