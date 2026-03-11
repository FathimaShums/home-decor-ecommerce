import { useState, useEffect } from 'react';
import { orderService } from '../services';

const AdminOrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('all');

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [modalLoading, setModalLoading] = useState(false);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        setLoading(true);
        try {
            const response = await orderService.getAll();
            setOrders(response.data.data);
        } catch (error) {
            console.error('Error loading orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = async (orderId) => {
        setModalLoading(true);
        try {
            const response = await orderService.getById(orderId);
            setSelectedOrder(response.data.data);
        } catch (error) {
            console.error('Error fetching order details:', error);
            alert('Failed to load order details');
        } finally {
            setModalLoading(false);
        }
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            await orderService.updateStatus(orderId, newStatus);
            // Refresh local state
            if (selectedOrder && selectedOrder._id === orderId) {
                setSelectedOrder({ ...selectedOrder, current_status: newStatus });
            }
            loadOrders();
        } catch (error) {
            console.error('Error updating order status:', error);
            alert('Failed to update order status');
        }
    };

    const filteredOrders = filterStatus === 'all'
        ? orders
        : orders.filter(order => order.current_status === filterStatus);

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'processing': return 'bg-blue-100 text-blue-800';
            case 'shipped': return 'bg-purple-100 text-purple-800';
            case 'delivered': return 'bg-green-100 text-green-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-display font-bold text-gray-900">Manage Orders</h1>

                <div className="flex items-center space-x-2">
                    <label className="text-sm font-medium text-gray-700">Filter Status:</label>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="form-select rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                    >
                        <option value="all">All Orders</option>
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>
            </div>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredOrders.map((order) => (
                            <tr key={order._id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {order.order_number}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {order.customer_snapshot?.name || 'Guest'}
                                    <div className="text-xs text-gray-400">{order.customer_snapshot?.email}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {new Date(order.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    LKR {order.pricing.total.toLocaleString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.current_status)}`}>
                                        {order.current_status.charAt(0).toUpperCase() + order.current_status.slice(1)}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right space-x-2">
                                    <button
                                        onClick={() => handleViewDetails(order._id)}
                                        className="text-primary-600 hover:text-primary-900 font-medium"
                                    >
                                        View
                                    </button>
                                    <select
                                        value={order.current_status}
                                        onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                        className="text-xs rounded border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="processing">Processing</option>
                                        <option value="shipped">Shipped</option>
                                        <option value="delivered">Delivered</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Order Details Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setSelectedOrder(null)}></div>

                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                        <div className="inline-block align-middle bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
                            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                <div className="flex justify-between items-start mb-6">
                                    <h3 className="text-2xl font-display font-bold text-gray-900" id="modal-title">
                                        Order Details: {selectedOrder.order_number}
                                    </h3>
                                    <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-500">
                                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                    {/* Customer & Shipping Info */}
                                    <div className="space-y-6">
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Customer Info</h4>
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <p className="font-medium text-gray-900">{selectedOrder.customer_snapshot?.name || 'Guest User'}</p>
                                                <p className="text-gray-600">{selectedOrder.customer_snapshot?.email}</p>
                                                <p className="text-gray-600">{selectedOrder.customer_snapshot?.phone || 'No phone provided'}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Shipping Address</h4>
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <p className="text-gray-600">{selectedOrder.shipping_address.address_line1}</p>
                                                {selectedOrder.shipping_address.address_line2 && (
                                                    <p className="text-gray-600">{selectedOrder.shipping_address.address_line2}</p>
                                                )}
                                                <p className="text-gray-600">
                                                    {selectedOrder.shipping_address.city}, {selectedOrder.shipping_address.state} {selectedOrder.shipping_address.postal_code}
                                                </p>
                                                <p className="text-gray-600">{selectedOrder.shipping_address.country}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Order Status</h4>
                                            <div className="flex items-center gap-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedOrder.current_status)}`}>
                                                    {selectedOrder.current_status.toUpperCase()}
                                                </span>
                                                <select
                                                    value={selectedOrder.current_status}
                                                    onChange={(e) => handleStatusUpdate(selectedOrder._id, e.target.value)}
                                                    className="text-sm rounded border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="processing">Processing</option>
                                                    <option value="shipped">Shipped</option>
                                                    <option value="delivered">Delivered</option>
                                                    <option value="cancelled">Cancelled</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Order Summary & Payment */}
                                    <div className="space-y-6">
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Order Summary</h4>
                                            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Subtotal</span>
                                                    <span className="font-medium text-gray-900">LKR {selectedOrder.pricing.subtotal.toLocaleString()}</span>
                                                </div>
                                                {selectedOrder.pricing.discount?.amount > 0 && (
                                                    <div className="flex justify-between text-green-600">
                                                        <span>Discount ({selectedOrder.pricing.discount.code})</span>
                                                        <span>-LKR {selectedOrder.pricing.discount.amount.toLocaleString()}</span>
                                                    </div>
                                                )}
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Tax</span>
                                                    <span className="font-medium text-gray-900">LKR {selectedOrder.pricing.tax.toLocaleString()}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Shipping</span>
                                                    <span className="font-medium text-gray-900">
                                                        {selectedOrder.pricing.shipping === 0 ? 'FREE' : `LKR ${selectedOrder.pricing.shipping.toLocaleString()}`}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between pt-2 border-t font-bold text-lg text-primary-600">
                                                    <span>Total</span>
                                                    <span>LKR {selectedOrder.pricing.total.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Payment Info</h4>
                                            <div className="bg-gray-50 p-4 rounded-lg">
                                                <p className="capitalize text-gray-900 font-medium">Method: {selectedOrder.payment.method.replace(/-/g, ' ')}</p>
                                                <p className={`text-sm mt-1 inline-block px-2 py-0.5 rounded-full font-medium ${selectedOrder.payment.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    Status: {selectedOrder.payment.status}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Items List */}
                                <div className="mb-4">
                                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Items Ordered</h4>
                                    <div className="border rounded-lg overflow-hidden">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Subtotal</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200 text-sm">
                                                {selectedOrder.items.map((item, index) => (
                                                    <tr key={index}>
                                                        <td className="px-6 py-4 flex items-center gap-3">
                                                            <img
                                                                src={item.product_snapshot.images?.[0] || 'https://via.placeholder.com/40'}
                                                                alt=""
                                                                className="w-10 h-10 object-cover rounded"
                                                            />
                                                            <div>
                                                                <p className="font-medium text-gray-900">{item.product_snapshot.name}</p>
                                                                <p className="text-gray-500 text-xs">{item.product_snapshot.category}</p>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-center text-gray-900">
                                                            LKR {item.unit_price.toLocaleString()}
                                                        </td>
                                                        <td className="px-6 py-4 text-center text-gray-900">
                                                            {item.quantity}
                                                        </td>
                                                        <td className="px-6 py-4 text-right font-medium text-gray-900">
                                                            LKR {(item.unit_price * item.quantity).toLocaleString()}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                                <button
                                    type="button"
                                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm"
                                    onClick={() => setSelectedOrder(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};


export default AdminOrdersPage;
