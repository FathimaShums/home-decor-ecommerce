import API from './api';

export const analyticsService = {
    getBestSellers: (limit = 10) => API.get(`/analytics/best-sellers?limit=${limit}`),
    getRevenue: (startDate, endDate) => API.get(`/analytics/revenue?startDate=${startDate}&endDate=${endDate}`),
    getCustomerLTV: (limit = 100) => API.get(`/analytics/customers/lifetime-value?limit=${limit}`),
    getProductPerformance: () => API.get('/analytics/products/performance'),
    getLowStockAlerts: () => API.get('/analytics/inventory/low-stock'),
    getSalesTrends: (startDate, endDate) => API.get(`/analytics/sales-trends?startDate=${startDate}&endDate=${endDate}`),
    getCategoryPerformance: (startDate, endDate) => API.get(`/analytics/category-performance?startDate=${startDate}&endDate=${endDate}`),
    getCustomerSegments: () => API.get('/analytics/customer-segments'),
};

export const productService = {
    getAll: (params) => API.get('/products', { params }),
    getById: (id) => API.get(`/products/${id}`),
    search: (query) => API.get(`/products/search?q=${query}`),
    getFeatured: () => API.get('/products/featured'),
    getBestSellers: () => API.get('/products/best-sellers'),
    updateStock: (id, quantity) => API.post(`/products/${id}/stock`, { quantity }),
    getLowStock: () => API.get('/products/low-stock'),
    create: (data) => API.post('/products', data),
    delete: (id) => API.delete(`/products/${id}`),
};

export const authService = {
    register: (data) => API.post('/customers/register', data),
    login: (data) => API.post('/customers/login', data),
    getProfile: () => API.get('/customers/profile'),
    updateProfile: (data) => API.put('/customers/profile', data),
};

export const cartService = {
    getCart: () => API.get('/cart'),
    addItem: (data) => API.post('/cart/items', data),
    updateItem: (itemId, data) => API.put(`/cart/items/${itemId}`, data),
    removeItem: (itemId) => API.delete(`/cart/items/${itemId}`),
    applyDiscount: (code) => API.post('/cart/discount', { code }),
    removeDiscount: () => API.delete('/cart/discount'),
    clearCart: () => API.delete('/cart'),
};

export const orderService = {
    create: (data) => API.post('/orders', data),
    getAll: () => API.get('/orders/admin/all'),
    getMyOrders: () => API.get('/orders'),
    getById: (id) => API.get(`/orders/${id}`),
    updateStatus: (id, status) => API.put(`/orders/${id}/status`, { status }),
    cancelOrder: (id) => API.post(`/orders/${id}/cancel`),
    trackOrder: (id) => API.get(`/orders/${id}/track`),
};

export const reviewService = {
    create: (data) => API.post('/reviews', data),
    getProductReviews: (productId, sort) => API.get(`/reviews/product/${productId}?sort=${sort || ''}`),
    markHelpful: (id) => API.put(`/reviews/${id}/helpful`),
};
