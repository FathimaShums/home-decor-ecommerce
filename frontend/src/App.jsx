import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import Home from './pages/Home';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import AdminOrdersPage from './pages/AdminOrdersPage';
import StockManagementPage from './pages/StockManagementPage';
import ProductManagementPage from './pages/ProductManagementPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

const ProtectedRoute = ({ children, adminOnly = false, customerOnly = false }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

    if (adminOnly) {
        if (!user) return <Navigate to="/login" />;
        if (user.role !== 'admin') return <Navigate to="/" />;
    }

    if (customerOnly) {
        if (user && user.role === 'admin') {
            return <Navigate to="/analytics" />;
        }
    }

    return children;
};

function App() {
    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow">
                <Routes>
                    <Route path="/" element={<Home />} />

                    {/* Customer/Guest Routes (Hidden from Admin) */}
                    <Route
                        path="/products"
                        element={
                            <ProtectedRoute customerOnly={true}>
                                <ProductsPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/products/:id"
                        element={
                            <ProtectedRoute customerOnly={true}>
                                <ProductDetailPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/cart"
                        element={
                            <ProtectedRoute customerOnly={true}>
                                <CartPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/checkout"
                        element={
                            <ProtectedRoute customerOnly={true}>
                                <CheckoutPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/orders"
                        element={
                            <ProtectedRoute customerOnly={true}>
                                <OrderHistoryPage />
                            </ProtectedRoute>
                        }
                    />

                    {/* Protected Admin Routes */}
                    <Route
                        path="/analytics"
                        element={
                            <ProtectedRoute adminOnly={true}>
                                <AnalyticsDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/orders"
                        element={
                            <ProtectedRoute adminOnly={true}>
                                <AdminOrdersPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/stock"
                        element={
                            <ProtectedRoute adminOnly={true}>
                                <StockManagementPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/products"
                        element={
                            <ProtectedRoute adminOnly={true}>
                                <ProductManagementPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
}

export default App;
