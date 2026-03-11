import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { orderService } from '../services';

const OrderHistoryPage = () => {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        setLoading(true);
        try {
            const response = await orderService.getMyOrders();
            setOrders(response.data.data);
        } catch (error) {
            console.error('Error loading orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            pending: 'bg-yellow-100 text-yellow-800',
            confirmed: 'bg-blue-100 text-blue-800',
            processing: 'bg-indigo-100 text-indigo-800',
            shipped: 'bg-purple-100 text-purple-800',
            delivered: 'bg-green-100 text-green-800',
            cancelled: 'bg-red-100 text-red-800'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    if (!user) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-20 text-center">
                <h2 className="text-2xl font-bold text-gray-900">Please Login</h2>
                <p className="text-gray-600 mt-2">You need to be logged in to view your order history.</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-4xl font-display font-bold gradient-text mb-8">My Orders</h1>

            {loading ? (
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-primary-500 mx-auto"></div>
                </div>
            ) : orders.length === 0 ? (
                <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                        <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
                    <p className="text-gray-600 mb-6">Start shopping to see your orders here!</p>
                    <a href="/products" className="btn-primary">
                        Browse Products
                    </a>
                </div>
            ) : (
                <div className="space-y-6">
                    {orders.map((order) => (
                        <div key={order._id} className="card">
                            {/* Order Header */}
                            <div className="flex flex-wrap justify-between items-start mb-4 pb-4 border-b">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        Order #{order.order_number}
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.current_status)}`}>
                                        {order.current_status.charAt(0).toUpperCase() + order.current_status.slice(1)}
                                    </span>
                                    <p className="text-lg font-bold text-gray-900 mt-2">
                                        LKR {order.pricing.total.toLocaleString()}
                                    </p>
                                </div>
                            </div>

                            {/* Order Items */}
                            <div className="space-y-3 mb-4">
                                {order.items.map((item, index) => (
                                    <div key={index} className="flex items-center gap-4">
                                        <img
                                            src={item.product_snapshot?.images?.[0] || item.product_snapshot?.thumbnail || 'https://via.placeholder.com/80'}
                                            alt={item.product_snapshot?.name}
                                            className="w-16 h-16 object-cover rounded"
                                        />
                                        <div className="flex-1">
                                            <h4 className="font-medium text-gray-900">
                                                {item.product_snapshot?.name || 'Product'}
                                            </h4>
                                            <p className="text-sm text-gray-600">
                                                Quantity: {item.quantity} × LKR {item.unit_price.toLocaleString()}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-gray-900">
                                                LKR {(item.quantity * item.unit_price).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Order Summary */}
                            <div className="pt-4 border-t">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-600">Subtotal</span>
                                    <span className="text-gray-900">LKR {order.pricing.subtotal.toLocaleString()}</span>
                                </div>
                                {order.pricing.discount > 0 && (
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-600">Discount</span>
                                        <span className="text-green-600">-LKR {order.pricing.discount.toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-600">Tax</span>
                                    <span className="text-gray-900">LKR {order.pricing.tax.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-600">Shipping</span>
                                    <span className="text-green-600">{order.pricing.shipping === 0 ? 'FREE' : `LKR ${order.pricing.shipping.toLocaleString()}`}</span>
                                </div>
                            </div>

                            {/* Shipping Address */}
                            <div className="mt-4 pt-4 border-t">
                                <h4 className="font-medium text-gray-900 mb-2">Shipping Address</h4>
                                <p className="text-sm text-gray-600">
                                    {order.shipping_address.street}<br />
                                    {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrderHistoryPage;
