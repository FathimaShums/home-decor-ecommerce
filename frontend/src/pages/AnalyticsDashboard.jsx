import { useState, useEffect } from 'react';
import { analyticsService } from '../services';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#f3a017', '#00aaaa', '#e88d0c', '#66cccc', '#c87109', '#33bbbb', '#a05407', '#008888'];

const AnalyticsDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState({
        startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
    });

    // State for all analytics data
    const [bestSellers, setBestSellers] = useState([]);
    const [revenueData, setRevenueData] = useState([]);
    const [customerLTV, setCustomerLTV] = useState([]);
    const [productPerformance, setProductPerformance] = useState([]);
    const [lowStock, setLowStock] = useState([]);
    const [salesTrends, setSalesTrends] = useState([]);
    const [categoryPerformance, setCategoryPerformance] = useState([]);
    const [customerSegments, setCustomerSegments] = useState([]);

    useEffect(() => {
        loadAllAnalytics();
    }, [dateRange]);

    const loadAllAnalytics = async () => {
        setLoading(true);
        try {
            const [bsRes, revRes, ltvRes, perfRes, stockRes, trendsRes, catRes, segRes] = await Promise.all([
                analyticsService.getBestSellers(10),
                analyticsService.getRevenue(dateRange.startDate, dateRange.endDate),
                analyticsService.getCustomerLTV(10),
                analyticsService.getProductPerformance(),
                analyticsService.getLowStockAlerts(),
                analyticsService.getSalesTrends(dateRange.startDate, dateRange.endDate),
                analyticsService.getCategoryPerformance(dateRange.startDate, dateRange.endDate),
                analyticsService.getCustomerSegments(),
            ]);

            setBestSellers(bsRes.data.data);
            setRevenueData(revRes.data.data);
            setCustomerLTV(ltvRes.data.data);
            setProductPerformance(perfRes.data.data.slice(0, 10));
            setLowStock(stockRes.data.data);
            setSalesTrends(trendsRes.data.data);
            setCategoryPerformance(catRes.data.data);
            setCustomerSegments(segRes.data.data.slice(0, 10));
        } catch (error) {
            console.error('Error loading analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(value);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary-500 mx-auto mb-4"></div>
                    <p className="text-gray-600 text-lg">Loading analytics...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-4xl font-display font-bold gradient-text mb-4">Analytics Dashboard</h1>
                <p className="text-gray-600">Real-time insights into your home decor e-commerce performance</p>

                {/* Date Range Selector */}
                <div className="mt-6 flex flex-wrap gap-4 items-center">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                        <input
                            type="date"
                            value={dateRange.startDate}
                            onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                            className="input-field"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                        <input
                            type="date"
                            value={dateRange.endDate}
                            onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                            className="input-field"
                        />
                    </div>
                    <button onClick={loadAllAnalytics} className="btn-primary mt-6">
                        Refresh Data
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* 1. Best Sellers Bar Chart */}
                <div className="card p-6 animate-fadeIn">
                    <h2 className="text-2xl font-display font-bold mb-4 text-primary-700">Top 10 Best Sellers</h2>
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={bestSellers}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="product_name" angle={-45} textAnchor="end" height={100} />
                            <YAxis />
                            <Tooltip formatter={(value) => formatCurrency(value)} />
                            <Legend />
                            <Bar dataKey="total_sold" fill="#f3a017" name="Units Sold" />
                            <Bar dataKey="revenue" fill="#00aaaa" name="Revenue (LKR)" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* 2. Category Performance Pie Chart */}
                <div className="card p-6 animate-fadeIn">
                    <h2 className="text-2xl font-display font-bold mb-4 text-primary-700">Category Revenue Distribution</h2>
                    <ResponsiveContainer width="100%" height={350}>
                        <PieChart>
                            <Pie
                                data={categoryPerformance}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ category, percent }) => `${category}: ${(percent * 100).toFixed(0)}%`}
                                outerRadius={120}
                                fill="#8884d8"
                                dataKey="revenue"
                            >
                                {categoryPerformance.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => formatCurrency(value)} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* 3. Sales Trends Area Chart */}
                <div className="card p-6 animate-fadeIn col-span-full">
                    <h2 className="text-2xl font-display font-bold mb-4 text-primary-700">Sales Trends Over Time</h2>
                    <ResponsiveContainer width="100%" height={350}>
                        <AreaChart data={salesTrends}>
                            <defs>
                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#f3a017" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#f3a017" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00aaaa" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#00aaaa" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" tickFormatter={(date) => new Date(date).toLocaleDateString()} />
                            <YAxis yAxisId="left" />
                            <YAxis yAxisId="right" orientation="right" />
                            <Tooltip labelFormatter={(date) => new Date(date).toLocaleDateString()} formatter={(value) => formatCurrency(value)} />
                            <Legend />
                            <Area yAxisId="left" type="monotone" dataKey="total_revenue" stroke="#f3a017" fillOpacity={1} fill="url(#colorRevenue)" name="Revenue (LKR)" />
                            <Area yAxisId="right" type="monotone" dataKey="total_orders" stroke="#00aaaa" fillOpacity={1} fill="url(#colorOrders)" name="Orders" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* 4. Customer Lifetime Value Table */}
                <div className="card p-6 animate-fadeIn">
                    <h2 className="text-2xl font-display font-bold mb-4 text-primary-700">Top 10 Customers (LTV)</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gradient-to-r from-primary-50 to-secondary-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-sm font-semibold">Customer</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold">Orders</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold">LTV</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {customerLTV.map((customer, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3 text-sm">{customer.name}</td>
                                        <td className="px-4 py-3 text-sm text-right">{customer.total_orders}</td>
                                        <td className="px-4 py-3 text-sm text-right font-semibold text-primary-600">
                                            {formatCurrency(customer.lifetime_value)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* 5. Product Performance Table */}
                <div className="card p-6 animate-fadeIn">
                    <h2 className="text-2xl font-display font-bold mb-4 text-primary-700">Product Performance Score</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gradient-to-r from-primary-50 to-secondary-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-sm font-semibold">Product</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold">Sold</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold">Rating</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold">Score</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {productPerformance.map((product, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3 text-sm">{product.name}</td>
                                        <td className="px-4 py-3 text-sm text-right">{product.units_sold}</td>
                                        <td className="px-4 py-3 text-sm text-right">
                                            ⭐ {product.average_rating?.toFixed(1) || 'N/A'}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right font-semibold text-secondary-600">
                                            {product.performance_score?.toFixed(0)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* 6. Low Stock Alerts */}
                <div className="card p-6 animate-fadeIn">
                    <h2 className="text-2xl font-display font-bold mb-4 text-primary-700">Low Stock Alerts</h2>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                        {lowStock.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">No low stock items</p>
                        ) : (
                            lowStock.map((product, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg border-l-4 border-red-500">
                                    <div className="flex-grow">
                                        <p className="font-semibold text-sm">{product.name}</p>
                                        <p className="text-xs text-gray-600">{product.category}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-red-600">{product.current_stock} left</p>
                                        <span className={`badge text-xs ${product.reorder_priority === 'URGENT' ? 'bg-red-500 text-white' : 'bg-orange-500 text-white'}`}>
                                            {product.reorder_priority}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* 7. Revenue by Category Line Chart */}
                <div className="card p-6 animate-fadeIn">
                    <h2 className="text-2xl font-display font-bold mb-4 text-primary-700">Revenue by Category & Month</h2>
                    <ResponsiveContainer width="100%" height={350}>
                        <LineChart data={revenueData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip formatter={(value) => formatCurrency(value)} />
                            <Legend />
                            <Line type="monotone" dataKey="revenue" stroke="#f3a017" strokeWidth={2} name="Revenue" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* 8. Customer Segments */}
                <div className="card p-6 animate-fadeIn col-span-full">
                    <h2 className="text-2xl font-display font-bold mb-4 text-primary-700">Customer Purchase Patterns</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {customerSegments.map((customer, idx) => (
                            <div key={idx} className="p-4 bg-gradient-to-br from-primary-50 to-secondary-50 rounded-lg">
                                <p className="font-semibold mb-2">{customer.name}</p>
                                <p className="text-sm text-gray-600 mb-2">{customer.email}</p>
                                <div className="space-y-1">
                                    {customer.favorite_categories?.slice(0, 3).map((cat, i) => (
                                        <div key={i} className="flex justify-between text-xs">
                                            <span className="font-medium">{cat.category}</span>
                                            <span className="text-primary-600">{cat.purchases} purchases</span>
                                        </div>
                                    ))}
                                </div>
                                <p className="mt-2 text-xs text-gray-500">
                                    Category Diversity: {customer.category_diversity}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
                <div className="card p-6 bg-gradient-to-br from-primary-500 to-primary-600 text-white">
                    <h3 className="text-sm font-medium opacity-90">Total Revenue</h3>
                    <p className="text-3xl font-bold mt-2">{formatCurrency(categoryPerformance.reduce((sum, cat) => sum + cat.revenue, 0))}</p>
                </div>
                <div className="card p-6 bg-gradient-to-br from-secondary-500 to-secondary-600 text-white">
                    <h3 className="text-sm font-medium opacity-90">Total Orders</h3>
                    <p className="text-3xl font-bold mt-2">{categoryPerformance.reduce((sum, cat) => sum + cat.order_count, 0)}</p>
                </div>
                <div className="card p-6 bg-gradient-to-br from-green-500 to-green-600 text-white">
                    <h3 className="text-sm font-medium opacity-90">Low Stock Items</h3>
                    <p className="text-3xl font-bold mt-2">{lowStock.length}</p>
                </div>
                <div className="card p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                    <h3 className="text-sm font-medium opacity-90">Top Customers LTV</h3>
                    <p className="text-3xl font-bold mt-2">
                        {formatCurrency(customerLTV.reduce((sum, customer) => sum + customer.lifetime_value, 0))}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
