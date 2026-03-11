import { useState, useEffect, useContext } from 'react';
import { productService } from '../services';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
    const { user } = useContext(AuthContext);
    const [featured, setFeatured] = useState([]);
    const [bestSellers, setBestSellers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const [featuredRes, bestSellersRes] = await Promise.all([
                    productService.getFeatured(),
                    productService.getBestSellers(),
                ]);
                setFeatured(featuredRes.data.data);
                setBestSellers(bestSellersRes.data.data);
            } catch (error) {
                console.error('Error loading products:', error);
            } finally {
                setLoading(false);
            }
        };
        loadProducts();
    }, []);

    return (
        <div>
            {/* Hero Section */}
            <div className="bg-gradient-to-br from-primary-100 via-secondary-50 to-primary-50 py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <h1 className="text-5xl md:text-6xl font-display font-bold gradient-text mb-6 animate-fadeIn">
                            Ceylon Home Decor
                        </h1>
                        <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
                            Transform your space with premium home furnishings from Sri Lanka. Handcrafted quality meets modern design.
                        </p>
                        <div className="flex justify-center gap-4">
                            {(!user || user.role === 'customer') && (
                                <Link to="/products" className="btn-primary">
                                    Shop Now
                                </Link>
                            )}
                            {user && user.role === 'admin' && (
                                <Link to="/analytics" className="btn-secondary">
                                    View Analytics
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Featured Products */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <h2 className="text-3xl font-display font-bold mb-8">Featured Products</h2>
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary-500 mx-auto"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {featured.map((product) => (
                            <div key={product._id} className="card group">
                                <div className="aspect-square overflow-hidden">
                                    <img
                                        src={product.images[0] || 'https://via.placeholder.com/300'}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                    />
                                </div>
                                <div className="p-4">
                                    <h3 className="font-semibold text-gray-800 mb-2">{product.name}</h3>
                                    <div className="flex justify-between items-center">
                                        <span className="text-primary-600 font-bold">
                                            LKR {product.pricing.final_price.toLocaleString()}
                                        </span>
                                        <span className="text-sm text-gray-500">⭐ {product.rating.average.toFixed(1)}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Best Sellers */}
            <div className="bg-gray-50 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-display font-bold mb-8">Best Sellers</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {bestSellers.slice(0, 4).map((product) => (
                            <div key={product._id} className="card group">
                                <div className="aspect-square overflow-hidden">
                                    <img
                                        src={product.images[0] || 'https://via.placeholder.com/300'}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                    />
                                </div>
                                <div className="p-4">
                                    <span className="badge bg-primary-500 text-white text-xs mb-2">Best Seller</span>
                                    <h3 className="font-semibold text-gray-800 mb-2">{product.name}</h3>
                                    <div className="flex justify-between items-center">
                                        <span className="text-primary-600 font-bold">
                                            LKR {product.pricing.final_price.toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Categories */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <h2 className="text-3xl font-display font-bold mb-8">Shop by Category</h2>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {['Furniture', 'Lighting', 'Wall Art', 'Textiles', 'Decorative'].map((cat) => (
                        <Link
                            key={cat}
                            to={`/products?category=${cat.toLowerCase().replace(' ', '-')}`}
                            className="card p-6 text-center hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
                        >
                            <h3 className="font-semibold text-lg text-gray-800">{cat}</h3>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Home;
