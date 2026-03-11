import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { orderService } from '../services';

const CheckoutPage = () => {
    const navigate = useNavigate();
    const { cart, cartTotal, clearCart } = useContext(CartContext);
    const { user, isAuthenticated } = useContext(AuthContext);

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        name: '',
        phone: '',
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        postal_code: '',
        country: 'Sri Lanka',
        payment_method: 'cash-on-delivery'
    });

    useEffect(() => {
        if (isAuthenticated && user) {
            setFormData(prev => ({
                ...prev,
                email: user.email,
                name: `${user.profile?.first_name || ''} ${user.profile?.last_name || ''}`,
                phone: user.profile?.phone || '',
                address_line1: user.profile?.address?.street || '',
                city: user.profile?.address?.city || '',
                state: user.profile?.address?.state || '',
                postal_code: user.profile?.address?.zipCode || '',
                country: user.profile?.address?.country || 'Sri Lanka',
            }));
        }
    }, [isAuthenticated, user]);

    const getSubtotal = () => {
        // Use cart summary if available (includes discount calculation)
        if (cart?.summary?.subtotal) {
            return cart.summary.subtotal;
        }
        // Fallback for guest carts
        if (!cart?.items && !cart?.length) return 0;
        const items = cart.items || cart;
        return items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
    };

    const getDiscount = () => {
        return cart?.summary?.discount_amount || 0;
    };

    const calculateTax = () => {
        // Use cart summary if available
        if (cart?.summary?.estimated_tax) {
            return cart.summary.estimated_tax;
        }
        // Fallback calculation for guest carts
        return getSubtotal() * 0.08;
    };

    const calculateTotal = () => {
        // Use cart summary if available
        if (cart?.summary?.estimated_total) {
            return cart.summary.estimated_total;
        }
        // Fallback for guest carts
        return getSubtotal() + calculateTax();
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const orderData = {
                shipping_address: {
                    address_line1: formData.address_line1,
                    address_line2: formData.address_line2,
                    city: formData.city,
                    state: formData.state,
                    postal_code: formData.postal_code,
                    country: formData.country,
                },
                payment_method: formData.payment_method,
            };

            if (!isAuthenticated) {
                // Formatting for guest order
                orderData.guest_info = {
                    email: formData.email,
                    name: formData.name,
                    phone: formData.phone,
                };
                // For guest users, we need to send items manually since they aren't in DB cart
                orderData.items = cart.items || cart;
            }

            const response = await orderService.create(orderData);

            if (response.data.success) {
                await clearCart();
                alert('Order placed successfully! Order #' + response.data.data.order_number);
                navigate('/');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            alert(error.response?.data?.message || 'Failed to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if ((!cart?.items || cart.items.length === 0) && (!Array.isArray(cart) || cart.length === 0)) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-20 text-center">
                <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
                <button onClick={() => navigate('/products')} className="btn-primary">
                    Start Shopping
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">Checkout</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Checkout Form */}
                <div className="space-y-6">
                    <div className="card">
                        <h2 className="text-xl font-semibold mb-4">Contact Information</h2>
                        <div className="space-y-4">
                            {!isAuthenticated && (
                                <div className="p-3 bg-blue-50 text-blue-700 rounded-lg text-sm mb-4">
                                    Already have an account? <button onClick={() => navigate('/login?redirect=checkout')} className="font-semibold underline">Log in</button> for faster checkout.
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium mb-1">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="input-field"
                                    disabled={isAuthenticated}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    required
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Phone Number</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    required
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="input-field"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <h2 className="text-xl font-semibold mb-4">Shipping Address</h2>
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Address Line 1</label>
                                <input
                                    type="text"
                                    name="address_line1"
                                    required
                                    value={formData.address_line1}
                                    onChange={handleChange}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Address Line 2 (Optional)</label>
                                <input
                                    type="text"
                                    name="address_line2"
                                    value={formData.address_line2}
                                    onChange={handleChange}
                                    className="input-field"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        required
                                        value={formData.city}
                                        onChange={handleChange}
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">State/Province</label>
                                    <input
                                        type="text"
                                        name="state"
                                        required
                                        value={formData.state}
                                        onChange={handleChange}
                                        className="input-field"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Postal Code</label>
                                    <input
                                        type="text"
                                        name="postal_code"
                                        required
                                        value={formData.postal_code}
                                        onChange={handleChange}
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Country</label>
                                    <select
                                        name="country"
                                        value={formData.country}
                                        onChange={handleChange}
                                        className="input-field"
                                    >
                                        <option value="Sri Lanka">Sri Lanka</option>
                                        <option value="India">India</option>
                                        <option value="Singapore">Singapore</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
                        <div className="space-y-2">
                            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                                <input
                                    type="radio"
                                    name="payment_method"
                                    value="cash-on-delivery"
                                    checked={formData.payment_method === 'cash-on-delivery'}
                                    onChange={handleChange}
                                    className="text-primary-600 focus:ring-primary-500"
                                />
                                <span className="ml-3 font-medium">Cash on Delivery</span>
                            </label>
                            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 opacity-50">
                                <input
                                    type="radio"
                                    name="payment_method"
                                    value="credit-card"
                                    checked={formData.payment_method === 'credit-card'}
                                    onChange={handleChange}
                                    disabled
                                    className="text-primary-600 focus:ring-primary-500"
                                />
                                <span className="ml-3 font-medium">Credit Card (Coming Soon)</span>
                            </label>
                        </div>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="btn-primary w-full py-4 text-lg"
                    >
                        {loading ? 'Processing...' : `Place Order • LKR ${calculateTotal().toLocaleString()}`}
                    </button>
                </div>

                {/* Order Summary */}
                <div>
                    <div className="card sticky top-24">
                        <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
                        <div className="space-y-4 mb-6 max-h-96 overflow-y-auto pr-2">
                            {(cart.items || cart).map((item, idx) => (
                                <div key={item._id || idx} className="flex gap-4 py-2 border-b last:border-0">
                                    <div className="w-16 h-16 rounded bg-gray-100 overflow-hidden flex-shrink-0">
                                        <img
                                            src={item.product_id?.images?.[0] || item.product_id?.thumbnail || 'https://via.placeholder.com/150'}
                                            alt={item.product_id?.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-grow">
                                        <h4 className="font-medium text-sm">{item.product_id?.name}</h4>
                                        <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                                        <p className="text-sm font-semibold">LKR {(item.unit_price * item.quantity).toLocaleString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-2 border-t pt-4">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>LKR {getSubtotal().toLocaleString()}</span>
                            </div>
                            {getDiscount() > 0 && (
                                <div className="flex justify-between text-green-600">
                                    <span>Discount {cart?.discount?.code && `(${cart.discount.code})`}</span>
                                    <span>-LKR {getDiscount().toLocaleString()}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-gray-600">
                                <span>Tax (8%)</span>
                                <span>LKR {calculateTax().toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Shipping</span>
                                <span className="text-green-600 font-semibold">FREE</span>
                            </div>
                            <div className="flex justify-between font-bold text-lg pt-2 border-t mt-2">
                                <span>Total</span>
                                <span className="text-primary-600">LKR {calculateTotal().toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
