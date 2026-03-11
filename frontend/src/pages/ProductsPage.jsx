import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { productService } from '../services';
import { ProductContext } from '../context/ProductContext';

const ProductsPage = () => {
    const navigate = useNavigate();
    const { filters, updateFilters } = useContext(ProductContext);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadProducts();
    }, [filters]);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const response = await productService.getAll(filters);
            setProducts(response.data.data);
        } catch (error) {
            console.error('Error loading products:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-4xl font-display font-bold gradient-text mb-8">Shop All Products</h1>

            {/* Filters */}
            <div className="mb-8 flex flex-wrap gap-4">
                <select
                    value={filters.category}
                    onChange={(e) => updateFilters({ category: e.target.value })}
                    className="input-field"
                >
                    <option value="">All Categories</option>
                    <option value="furniture">Furniture</option>
                    <option value="lighting">Lighting</option>
                    <option value="wall-art">Wall Art</option>
                    <option value="textiles">Textiles</option>
                    <option value="decorative">Decorative</option>
                </select>

                <select
                    value={filters.sort}
                    onChange={(e) => updateFilters({ sort: e.target.value })}
                    className="input-field"
                >
                    <option value="newest">Newest</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                    <option value="popular">Most Popular</option>
                </select>
            </div>

            {/* Products Grid */}
            {loading ? (
                <div className="text-center py-20">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary-500 mx-auto"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {products.map((product) => (
                        <div key={product._id} className="card group animate-fadeIn">
                            <div className="aspect-square overflow-hidden">
                                <img
                                    src={product.thumbnail || product.images[0] || 'https://via.placeholder.com/300'}
                                    alt={product.name}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                            </div>
                            <div className="p-4">
                                <span className="text-xs text-gray-500 uppercase">{product.category}</span>
                                <h3 className="font-semibold text-gray-800 mb-2 mt-1">{product.name}</h3>
                                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <span className="text-primary-600 font-bold text-lg">
                                            LKR {product.pricing.final_price.toLocaleString()}
                                        </span>
                                        {product.pricing.discount_percentage > 0 && (
                                            <span className="text-sm text-gray-400 line-through ml-2">
                                                LKR {product.pricing.base_price.toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-sm text-gray-500">⭐ {product.rating.average.toFixed(1)}</span>
                                </div>
                                <button
                                    onClick={() => navigate(`/products/${product._id}`)}
                                    className="btn-primary w-full mt-4 text-sm"
                                >
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProductsPage;
