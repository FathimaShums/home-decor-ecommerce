import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { productService } from '../services';

const StockManagementPage = () => {
    const { user } = useContext(AuthContext);
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [updating, setUpdating] = useState({});
    const [stockUpdates, setStockUpdates] = useState({});

    useEffect(() => {
        loadProducts();
    }, []);

    useEffect(() => {
        applyFilter();
    }, [products, filter]);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const response = await productService.getAll({ limit: 1000 });
            setProducts(response.data.data);
        } catch (error) {
            console.error('Error loading products:', error);
            alert('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const applyFilter = () => {
        let filtered = [...products];

        if (filter === 'low-stock') {
            filtered = filtered.filter(p => p.stock.status === 'low-stock');
        } else if (filter === 'out-of-stock') {
            filtered = filtered.filter(p => p.stock.status === 'out-of-stock');
        } else if (filter === 'in-stock') {
            filtered = filtered.filter(p => p.stock.status === 'in-stock');
        }

        filtered.sort((a, b) => a.stock.total_quantity - b.stock.total_quantity);
        setFilteredProducts(filtered);
    };

    const handleStockChange = (productId, value) => {
        setStockUpdates(prev => ({
            ...prev,
            [productId]: parseInt(value) || 0
        }));
    };

    const updateStock = async (productId) => {
        const newQuantity = stockUpdates[productId];

        if (newQuantity === undefined || newQuantity < 0) {
            alert('Please enter a valid quantity');
            return;
        }

        setUpdating(prev => ({ ...prev, [productId]: true }));
        try {
            await productService.updateStock(productId, newQuantity);

            setProducts(prev => prev.map(p =>
                p._id === productId
                    ? {
                        ...p,
                        stock: {
                            ...p.stock,
                            total_quantity: newQuantity,
                            status: newQuantity === 0 ? 'out-of-stock' :
                                newQuantity <= p.stock.low_stock_threshold ? 'low-stock' : 'in-stock'
                        }
                    }
                    : p
            ));

            setStockUpdates(prev => {
                const updated = { ...prev };
                delete updated[productId];
                return updated;
            });

            alert('Stock updated successfully');
        } catch (error) {
            console.error('Error updating stock:', error);
            alert('Failed to update stock');
        } finally {
            setUpdating(prev => ({ ...prev, [productId]: false }));
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            'in-stock': 'bg-green-100 text-green-800',
            'low-stock': 'bg-yellow-100 text-yellow-800',
            'out-of-stock': 'bg-red-100 text-red-800'
        };

        return (
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badges[status]}`}>
                {status.replace('-', ' ').toUpperCase()}
            </span>
        );
    };

    if (!user || user.role !== 'admin') {
        return (
            <div className="max-w-7xl mx-auto px-4 py-20 text-center">
                <h2 className="text-2xl font-bold text-red-600">Access Denied</h2>
                <p className="text-gray-600 mt-2">This page is only accessible to administrators.</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-display font-bold gradient-text">Stock Management</h1>
                <button onClick={loadProducts} className="btn-secondary">
                    🔄 Refresh
                </button>
            </div>

            {/* Filters */}
            <div className="card mb-6">
                <div className="flex gap-2 flex-wrap">
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-4 py-2 rounded-lg font-semibold ${filter === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                    >
                        All Products ({products.length})
                    </button>
                    <button
                        onClick={() => setFilter('in-stock')}
                        className={`px-4 py-2 rounded-lg font-semibold ${filter === 'in-stock' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                    >
                        In Stock ({products.filter(p => p.stock.status === 'in-stock').length})
                    </button>
                    <button
                        onClick={() => setFilter('low-stock')}
                        className={`px-4 py-2 rounded-lg font-semibold ${filter === 'low-stock' ? 'bg-yellow-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                    >
                        Low Stock ({products.filter(p => p.stock.status === 'low-stock').length})
                    </button>
                    <button
                        onClick={() => setFilter('out-of-stock')}
                        className={`px-4 py-2 rounded-lg font-semibold ${filter === 'out-of-stock' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                    >
                        Out of Stock ({products.filter(p => p.stock.status === 'out-of-stock').length})
                    </button>
                </div>
            </div>

            {/* Products Table */}
            {loading ? (
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary-500 mx-auto"></div>
                </div>
            ) : (
                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Product
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Category
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Current Stock
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Update Stock
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredProducts.map((product) => (
                                    <tr key={product._id} className={product.stock.status === 'out-of-stock' ? 'bg-red-50' : product.stock.status === 'low-stock' ? 'bg-yellow-50' : ''}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 flex-shrink-0">
                                                    <img
                                                        className="h-10 w-10 rounded object-cover"
                                                        src={product.thumbnail || product.images[0] || 'https://via.placeholder.com/40'}
                                                        alt={product.name}
                                                    />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {product.name}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900 capitalize">{product.category}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-semibold text-gray-900">{product.stock.total_quantity}</div>
                                            <div className="text-xs text-gray-500">Threshold: {product.stock.low_stock_threshold}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {getStatusBadge(product.stock.status)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    placeholder={product.stock.total_quantity}
                                                    value={stockUpdates[product._id] ?? ''}
                                                    onChange={(e) => handleStockChange(product._id, e.target.value)}
                                                    className="input-field w-24"
                                                />
                                                <button
                                                    onClick={() => updateStock(product._id)}
                                                    disabled={updating[product._id] || stockUpdates[product._id] === undefined}
                                                    className="btn-primary text-sm px-4 py-2 disabled:opacity-50"
                                                >
                                                    {updating[product._id] ? 'Saving...' : 'Update'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {filteredProducts.length === 0 && (
                        <div className="text-center py-12 text-gray-500">
                            No products found with selected filter
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default StockManagementPage;
