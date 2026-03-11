import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { cartCount } = useContext(CartContext);

    return (
        <nav className="glass sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <Link to="/" className="flex items-center space-x-2">
                        <span className="text-2xl font-display font-bold gradient-text">Ceylon Home Decor</span>
                    </Link>

                    <div className="hidden md:flex space-x-8">
                        <Link to="/" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">
                            Home
                        </Link>
                        {(!user || user.role === 'customer') && (
                            <Link to="/products" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">
                                Shop
                            </Link>
                        )}
                        {user && user.role === 'customer' && (
                            <Link to="/orders" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">
                                My Orders
                            </Link>
                        )}
                        {user && user.role === 'admin' && (
                            <Link to="/analytics" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">
                                Analytics
                            </Link>
                        )}
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* Cart - Customer Only */}
                        {(!user || user.role === 'customer') && (
                            <Link to="/cart" className="relative">
                                <button className="p-2 hover:bg-primary-50 rounded-lg transition-colors">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                    {cartCount > 0 && (
                                        <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                            {cartCount}
                                        </span>
                                    )}
                                </button>
                            </Link>
                        )}

                        {/* Auth Buttons */}
                        {user ? (
                            <>
                                {user.role === 'admin' && (
                                    <>
                                        <Link to="/admin/orders" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">
                                            Manage Orders
                                        </Link>
                                        <Link to="/admin/stock" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">
                                            Stock
                                        </Link>
                                        <Link to="/admin/products" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">
                                            Products
                                        </Link>
                                    </>
                                )}
                                <button onClick={logout} className="btn-primary text-sm">
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-gray-700 hover:text-primary-600 transition-colors font-medium">
                                    Login
                                </Link>
                                <Link to="/register" className="btn-primary text-sm">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
