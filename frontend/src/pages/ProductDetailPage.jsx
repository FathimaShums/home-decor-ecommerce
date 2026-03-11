import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productService, reviewService } from '../services';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const ProductDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addItem } = useContext(CartContext);
    const { user } = useContext(AuthContext);
    const [product, setProduct] = useState(null);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [reviews, setReviews] = useState([]);
    const [newReview, setNewReview] = useState({ rating: 5, title: '', comment: '' });

    useEffect(() => {
        loadProduct();
        loadReviews();
    }, [id]);

    const loadProduct = async () => {
        setLoading(true);
        try {
            const response = await productService.getById(id);
            setProduct(response.data.data);
            if (response.data.data.variants && response.data.data.variants.length > 0) {
                setSelectedVariant(response.data.data.variants[0]);
            }
        } catch (error) {
            console.error('Error loading product:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadReviews = async () => {
        try {
            const response = await reviewService.getProductReviews(id);
            setReviews(response.data.data);
        } catch (error) {
            console.error('Error loading reviews:', error);
        }
    };

    const handleAddToCart = () => {
        if (!product) return;
        addItem(
            product._id,
            selectedVariant,
            null, // customization
            quantity,
            product // Pass full product details for local cart
        );
        alert('Added to cart!');
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!user) {
            alert('Please login to submit a review');
            return;
        }

        try {
            const reviewData = {
                product_id: id,
                rating: newReview.rating,
                title: newReview.title,
                comment: newReview.comment
            };

            await reviewService.create(reviewData);

            // Reset form and reload reviews
            setNewReview({ rating: 5, title: '', comment: '' });
            loadReviews();
            loadProduct(); // Reload product to update average rating
            alert('Review submitted successfully!');
        } catch (error) {
            console.error('Error submitting review:', error);
            alert(error.response?.data?.message || 'Failed to submit review');
        }
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-20 text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary-500 mx-auto"></div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-20 text-center">
                <h2 className="text-2xl font-bold text-gray-800">Product not found</h2>
                <button onClick={() => navigate('/products')} className="btn-primary mt-4">
                    Back to Products
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
                <button onClick={() => navigate('/')} className="hover:text-primary-600">Home</button>
                <span>/</span>
                <button onClick={() => navigate('/products')} className="hover:text-primary-600">Products</button>
                <span>/</span>
                <span className="text-gray-900">{product.name}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
                {/* Product Image */}
                <div className="space-y-4">
                    <div className="aspect-square overflow-hidden rounded-2xl bg-gray-100">
                        <img
                            src={product.images[0] || 'https://via.placeholder.com/600'}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    {product.images.length > 1 && (
                        <div className="grid grid-cols-4 gap-2">
                            {product.images.slice(1, 5).map((img, idx) => (
                                <div key={idx} className="aspect-square overflow-hidden rounded-lg bg-gray-100">
                                    <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Product Info */}
                <div>
                    <div className="mb-4">
                        <span className="text-sm text-primary-600 font-semibold uppercase tracking-wide">
                            {product.category}
                        </span>
                        {product.subcategory && (
                            <span className="text-sm text-gray-500 ml-2">• {product.subcategory}</span>
                        )}
                    </div>

                    <h1 className="text-4xl font-display font-bold text-gray-900 mb-4">{product.name}</h1>

                    <div className="flex items-center gap-4 mb-6">
                        <div className="flex items-center">
                            <span className="text-2xl">⭐</span>
                            <span className="ml-2 text-xl font-semibold">{product.rating.average.toFixed(1)}</span>
                            <span className="ml-2 text-gray-500">({product.rating.count} reviews)</span>
                        </div>
                    </div>

                    <div className="mb-6">
                        <div className="flex items-baseline gap-3">
                            <span className="text-4xl font-bold text-primary-600">
                                LKR {product.pricing.final_price.toLocaleString()}
                            </span>
                            {product.pricing.discount_percentage > 0 && (
                                <>
                                    <span className="text-2xl text-gray-400 line-through">
                                        LKR {product.pricing.base_price.toLocaleString()}
                                    </span>
                                    <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm font-semibold">
                                        {product.pricing.discount_percentage}% OFF
                                    </span>
                                </>
                            )}
                        </div>
                    </div>

                    <p className="text-gray-700 mb-8 text-lg leading-relaxed">{product.description}</p>

                    {/* Variants */}
                    {product.variants && product.variants.length > 0 && (
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-3">
                                Select {product.variants[0].option_type}:
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {product.variants.map((variant) => (
                                    <button
                                        key={variant.sku}
                                        onClick={() => setSelectedVariant(variant)}
                                        className={`px-4 py-2 rounded-lg border-2 transition-all ${selectedVariant?.sku === variant.sku
                                            ? 'border-primary-600 bg-primary-50 text-primary-600'
                                            : 'border-gray-300 hover:border-gray-400'
                                            }`}
                                    >
                                        {variant.option_value}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Quantity */}
                    <div className="mb-8">
                        <label className="block text-sm font-semibold text-gray-700 mb-3">Quantity:</label>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-gray-400 flex items-center justify-center font-semibold"
                            >
                                -
                            </button>
                            <span className="w-16 text-center font-semibold text-lg">{quantity}</span>
                            <button
                                onClick={() => setQuantity(quantity + 1)}
                                className="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-gray-400 flex items-center justify-center font-semibold"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    {/* Stock Status */}
                    <div className="mb-6">
                        {product.stock.status === 'in-stock' && (
                            <span className="text-green-600 font-semibold">✓ In Stock</span>
                        )}
                        {product.stock.status === 'low-stock' && (
                            <span className="text-orange-600 font-semibold">⚠️ Only {product.stock.total_quantity} left!</span>
                        )}
                        {product.stock.status === 'out-of-stock' && (
                            <span className="text-red-600 font-semibold">✗ Out of Stock</span>
                        )}
                    </div>

                    {/* Add to Cart */}
                    <button
                        onClick={handleAddToCart}
                        disabled={product.stock.status === 'out-of-stock'}
                        className="btn-primary w-full text-lg py-4 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        🛒 Add to Cart
                    </button>

                    {/* Product Details */}
                    <div className="mt-8 border-t pt-8">
                        <h3 className="font-semibold text-lg mb-4">Product Details</h3>
                        <dl className="grid grid-cols-2 gap-4">
                            {product.brand && (
                                <>
                                    <dt className="text-gray-600">Brand:</dt>
                                    <dd className="font-semibold">{product.brand}</dd>
                                </>
                            )}
                            {product.attributes.material && (
                                <>
                                    <dt className="text-gray-600">Material:</dt>
                                    <dd className="font-semibold">{product.attributes.material}</dd>
                                </>
                            )}
                            {product.attributes.dimensions && (
                                <>
                                    <dt className="text-gray-600">Dimensions:</dt>
                                    <dd className="font-semibold">
                                        {product.attributes.dimensions.length} × {product.attributes.dimensions.width} × {product.attributes.dimensions.height} {product.attributes.dimensions.unit}
                                    </dd>
                                </>
                            )}
                            {product.attributes.style && (
                                <>
                                    <dt className="text-gray-600">Style:</dt>
                                    <dd className="font-semibold">{product.attributes.style}</dd>
                                </>
                            )}
                        </dl>
                    </div>
                </div>
            </div>

            {/* Reviews Section */}
            {/* Reviews Section */}
            <div className="border-t pt-12">
                <h2 className="text-3xl font-bold mb-8">Customer Reviews</h2>

                {/* Review Form */}
                {user ? (
                    <div className="card mb-8">
                        <h3 className="text-xl font-semibold mb-4">Write a Review</h3>
                        <form onSubmit={handleSubmitReview}>
                            <div className="mb-4">
                                <label className="block text-sm font-semibold mb-2">Rating</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setNewReview({ ...newReview, rating: star })}
                                            className="text-3xl"
                                        >
                                            {star <= newReview.rating ? '⭐' : '☆'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-semibold mb-2">Title</label>
                                <input
                                    type="text"
                                    value={newReview.title}
                                    onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                                    className="input-field"
                                    placeholder="Summary of your review"
                                />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-semibold mb-2">Title</label>
                                <textarea
                                    value={newReview.comment}
                                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                                    className="input-field"
                                    rows="4"
                                    placeholder="Share your thoughts about this product"
                                ></textarea>
                            </div>
                            <button type="submit" className="btn-primary">
                                Submit Review
                            </button>
                        </form>
                    </div>
                ) : (
                    <div className="text-center text-gray-500 py-8 bg-gray-50 rounded-lg">
                        <p className="mb-4">Login to view and submit reviews</p>
                        <button onClick={() => navigate('/login')} className="btn-primary">
                            Login
                        </button>
                    </div>
                )}

                {/* Reviews List */}
                <div className="space-y-6">
                    {reviews.map((review) => (
                        <div key={review._id} className="border-b pb-6 last:border-0">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-semibold">{review.customer_id?.profile?.first_name || 'Customer'}</span>
                                        {review.is_verified_purchase && (
                                            <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">Verified Purchase</span>
                                        )}
                                    </div>
                                    <div className="text-yellow-400">
                                        {'⭐'.repeat(review.rating)}
                                    </div>
                                </div>
                                <span className="text-sm text-gray-500">
                                    {new Date(review.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                            <h4 className="font-semibold mb-2">{review.title}</h4>
                            <p className="text-gray-700">{review.comment}</p>
                        </div>
                    ))}
                    {reviews.length === 0 && (
                        <p className="text-center text-gray-500 py-8">No reviews yet. Be the first to write one!</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductDetailPage;
