import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

const CartPage = () => {
    const navigate = useNavigate();
    const { cart, updateItem, removeItem, applyDiscount, loading } = useContext(CartContext);
    const [discountCode, setDiscountCode] = useState('');
    const [discountError, setDiscountError] = useState('');

    const handleApplyDiscount = async () => {
        if (!discountCode.trim()) {
            setDiscountError('Please enter a discount code');
            return;
        }
        setDiscountError('');
        try {
            await applyDiscount(discountCode);
            setDiscountCode('');
        } catch (error) {
            setDiscountError(error.response?.data?.message || 'Invalid discount code');
        }
    };


    const calculateSubtotal = () => {
        return cart?.summary?.subtotal || 0;
    };

    const getDiscount = () => {
        return cart?.summary?.discount_amount || 0;
    };

    const calculateTax = () => {
        return cart?.summary?.estimated_tax || 0;
    };

    const calculateTotal = () => {
        return cart?.summary?.estimated_total || 0;
    };

    // Debug logging
    console.log('Cart object:', cart);
    console.log('Subtotal:', calculateSubtotal());
    console.log('Tax:', calculateTax());
    console.log('Total:', calculateTotal());

    if (!cart?.items || cart.items.length === 0) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-20 text-center">
                <div className="text-6xl mb-4">🛒</div>
                <h2 className="text-3xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
                <p className="text-gray-600 mb-8">Start shopping to add items to your cart</p>
                <button onClick={() => navigate('/products')} className="btn-primary">
                    Browse Products
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-4xl font-display font-bold gradient-text mb-8">Shopping Cart</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Cart Items */}
                <div className="lg:col-span-2 space-y-4">
                    {cart.items.map((item) => (
                        <div key={item._id} className="card flex gap-6">
                            <div className="w-32 h-32 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                                <img
                                    src={item.product_id?.thumbnail || item.product_id?.images?.[0] || 'https://via.placeholder.com/150'}
                                    alt={item.product_id?.name || 'Product'}
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            <div className="flex-grow">
                                <h3 className="font-semibold text-lg text-gray-900 mb-1">
                                    {item.product_id?.name || 'Product'}
                                </h3>
                                <p className="text-sm text-gray-600 mb-2">
                                    {item.product_id?.category || 'Category'}
                                </p>
                                {item.variant && (
                                    <p className="text-sm text-gray-500 mb-2">
                                        {item.variant.option_type}: {item.variant.option_value}
                                    </p>
                                )}

                                <div className="flex items-center gap-4 mt-4">
                                    {/* Quantity Controls */}
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => updateItem(item._id, { quantity: Math.max(1, item.quantity - 1) })}
                                            className="w-8 h-8 rounded border-2 border-gray-300 hover:border-gray-400 flex items-center justify-center"
                                        >
                                            -
                                        </button>
                                        <span className="w-12 text-center font-semibold">{item.quantity}</span>
                                        <button
                                            onClick={() => updateItem(item._id, { quantity: item.quantity + 1 })}
                                            className="w-8 h-8 rounded border-2 border-gray-300 hover:border-gray-400 flex items-center justify-center"
                                        >
                                            +
                                        </button>
                                    </div>

                                    {/* Remove Button */}
                                    <button
                                        onClick={() => removeItem(item._id)}
                                        className="text-red-600 hover:text-red-700 text-sm font-semibold"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>

                            <div className="text-right">
                                <p className="text-2xl font-bold text-primary-600">
                                    LKR {(item.unit_price * item.quantity).toLocaleString()}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">
                                    LKR {item.unit_price.toLocaleString()} each
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Order Summary */}
                <div className="lg:col-span-1">
                    <div className="card sticky top-24">
                        <h2 className="text-2xl font-bold mb-6">Order Summary</h2>

                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal ({cart.items.length} items)</span>
                                <span>LKR {calculateSubtotal().toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Tax (8%)</span>
                                <span>LKR {calculateTax().toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Shipping</span>
                                <span className="text-green-600 font-semibold">FREE</span>
                            </div>
                        </div>

                        {/* Discount Code Section */}
                        <div className="mb-6 pb-6 border-b">
                            <label className="block text-sm font-semibold mb-2">Discount Code</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={discountCode}
                                    onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                                    placeholder="Enter code"
                                    className="input-field flex-grow"
                                    disabled={cart?.discount?.code}
                                />
                                <button
                                    onClick={handleApplyDiscount}
                                    disabled={loading || cart?.discount?.code}
                                    className="btn-primary px-6 disabled:opacity-50"
                                >
                                    Apply
                                </button>
                            </div>
                            {discountError && (
                                <p className="text-red-600 text-sm mt-2">{discountError}</p>
                            )}
                            {cart?.discount?.code && (
                                <div className="mt-2 flex items-center justify-between text-sm">
                                    <span className="text-green-600 font-semibold">
                                        ✓ {cart.discount.code} applied
                                    </span>
                                    <button
                                        onClick={async () => {
                                            try {
                                                await applyDiscount(null);
                                            } catch (error) {
                                                console.error('Error removing discount:', error);
                                            }
                                        }}
                                        className="text-red-600 hover:text-red-700 font-semibold"
                                    >
                                        Remove
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="border-t pt-4 mb-6">
                            {getDiscount() > 0 && (
                                <div className="flex justify-between text-green-600 mb-2">
                                    <span>Discount</span>
                                    <span>-LKR {getDiscount().toLocaleString()}</span>
                                </div>
                            )}
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-semibold">Total</span>
                                <span className="text-3xl font-bold text-primary-600">
                                    LKR {calculateTotal().toLocaleString()}
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={() => navigate('/checkout')}
                            className="btn-primary w-full text-lg py-4 mb-3"
                        >
                            Proceed to Checkout
                        </button>

                        <button
                            onClick={() => navigate('/products')}
                            className="btn-secondary w-full"
                        >
                            Continue Shopping
                        </button>

                        {/* Security Badge */}
                        <div className="mt-6 pt-6 border-t text-center">
                            <p className="text-sm text-gray-500 mb-2">🔒 Secure Checkout</p>
                            <p className="text-xs text-gray-400">Your payment information is protected</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
