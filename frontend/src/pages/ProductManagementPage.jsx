import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { productService } from '../services';

const ProductManagementPage = () => {
    const { user } = useContext(AuthContext);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: 'furniture',
        base_price: '',
        stock_quantity: '',
        images: '',
        tags: '',
        featured: false,
        best_seller: false
    });

    useEffect(() => {
        loadProducts();
    }, []);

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

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const productData = {
                name: formData.name,
                description: formData.description,
                category: formData.category,
                pricing: {
                    base_price: parseFloat(formData.base_price),
                    discount_percentage: 0
                },
                stock: {
                    total_quantity: parseInt(formData.stock_quantity),
                    low_stock_threshold: 10
                },
                images: formData.images ? formData.images.split(',').map(url => url.trim()) : ['https://via.placeholder.com/400'],
                tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [],
                featured: formData.featured,
                best_seller: formData.best_seller,
                status: 'active'
            };

            await productService.create(productData);
            alert('Product created successfully!');
            setShowAddForm(false);
            setFormData({
                name: '',
                description: '',
                category: 'furniture',
                base_price: '',
                stock_quantity: '',
                images: '',
                tags: '',
                featured: false,
                best_seller: false
            });
            loadProducts();
        } catch (error) {
            console.error('Error creating product:', error);
            alert(`Failed to create product: ${error.response?.data?.message || error.message}`);
        }
    };

    const handleDelete = async (productId, productName) => {
        if (!window.confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`)) {
            return;
        }

        try {
            await productService.delete(productId);
            alert('Product deleted successfully!');
            loadProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            alert('Failed to delete product');
        }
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
                <h1 className="text-4xl font-display font-bold gradient-text">Product Management</h1>
                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="btn-primary"
                >
                    {showAddForm ? 'Cancel' : '+ Add Product'}
                </button>
            </div>

            {/* Add Product Form */}
            {showAddForm && (
                <div className="card mb-8">
                    <h2 className="text-2xl font-semibold mb-6">Add New Product</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Product Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    required
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="input-field"
                                    placeholder="e.g., Batik Cushion Cover"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Category *</label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleInputChange}
                                    className="input-field"
                                    required
                                >
                                    <option value="furniture">Furniture</option>
                                    <option value="lighting">Lighting</option>
                                    <option value="wall-art">Wall Art</option>
                                    <option value="textiles">Textiles</option>
                                    <option value="decorative">Decorative</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Description *</label>
                            <textarea
                                name="description"
                                required
                                value={formData.description}
                                onChange={handleInputChange}
                                className="input-field"
                                rows="3"
                                placeholder="Detailed product description"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Price (LKR) *</label>
                                <input
                                    type="number"
                                    name="base_price"
                                    required
                                    min="0"
                                    step="0.01"
                                    value={formData.base_price}
                                    onChange={handleInputChange}
                                    className="input-field"
                                    placeholder="e.g., 5000"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Initial Stock Quantity *</label>
                                <input
                                    type="number"
                                    name="stock_quantity"
                                    required
                                    min="0"
                                    value={formData.stock_quantity}
                                    onChange={handleInputChange}
                                    className="input-field"
                                    placeholder="e.g., 50"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Image URLs (comma-separated)</label>
                            <input
                                type="text"
                                name="images"
                                value={formData.images}
                                onChange={handleInputChange}
                                className="input-field"
                                placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                            />
                            <p className="text-xs text-gray-500 mt-1">Leave blank to use placeholder image</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Tags (comma-separated)</label>
                            <input
                                type="text"
                                name="tags"
                                value={formData.tags}
                                onChange={handleInputChange}
                                className="input-field"
                                placeholder="traditional, handmade, sri lankan"
                            />
                        </div>

                        <div className="flex gap-6">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="featured"
                                    checked={formData.featured}
                                    onChange={handleInputChange}
                                    className="mr-2"
                                />
                                <span className="text-sm font-medium">Featured Product</span>
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="best_seller"
                                    checked={formData.best_seller}
                                    onChange={handleInputChange}
                                    className="mr-2"
                                />
                                <span className="text-sm font-medium">Best Seller</span>
                            </label>
                        </div>

                        <div className="flex gap-4">
                            <button type="submit" className="btn-primary">
                                Create Product
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowAddForm(false)}
                                className="btn-secondary"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Products List */}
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
                                        Price
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Stock
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {products.map((product) => (
                                    <tr key={product._id}>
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
                                                    {product.new_arrival && (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                                            New
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900 capitalize">{product.category}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-semibold text-gray-900">
                                                LKR {product.pricing.final_price.toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{product.stock.total_quantity}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {product.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button
                                                onClick={() => handleDelete(product._id, product.name)}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {products.length === 0 && (
                        <div className="text-center py-12 text-gray-500">
                            No products found
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ProductManagementPage;
