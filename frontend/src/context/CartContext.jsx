import { createContext, useState, useEffect, useContext } from 'react';
import { cartService } from '../services';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const { isAuthenticated, user } = useContext(AuthContext);
    const [cart, setCart] = useState({ items: [], summary: { estimated_total: 0 } });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            loadCart();
        } else {
            // Load from local storage
            const savedCart = localStorage.getItem('guest_cart');
            if (savedCart) {
                setCart(JSON.parse(savedCart));
            }
        }
    }, [isAuthenticated]);

    const saveLocalCart = (newCart) => {
        setCart(newCart);
        localStorage.setItem('guest_cart', JSON.stringify(newCart));
    };

    const loadCart = async () => {
        setLoading(true);
        try {
            const response = await cartService.getCart();
            console.log('Cart Response:', response.data.data);
            console.log('Cart Summary:', response.data.data.summary);
            setCart(response.data.data);
        } catch (error) {
            console.error('Error loading cart:', error);
            if (error.response?.status === 404) {
                // Cart doesn't exist yet, that's fine
                setCart({ items: [], summary: { estimated_total: 0 } });
            }
        } finally {
            setLoading(false);
        }
    };

    const addItem = async (productId, variant, customization, quantity, productDetails = null) => {
        if (!isAuthenticated) {
            // Local cart logic
            const currentItems = cart.items || [];
            const existingItemIndex = currentItems.findIndex(
                item => (item.product_id._id || item.product_id) === productId &&
                    JSON.stringify(item.variant) === JSON.stringify(variant)
            );

            let newItems = [...currentItems];

            if (existingItemIndex > -1) {
                newItems[existingItemIndex].quantity += quantity;
            } else {
                newItems.push({
                    _id: Date.now().toString(), // Helper ID for local use
                    product_id: productDetails || productId, // Use full object if available, otherwise fallback to ID
                    variant,
                    customization,
                    quantity,
                    unit_price: productDetails?.pricing?.final_price || 0,
                });
            }

            // Calculate total simplified
            const total = newItems.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);

            saveLocalCart({ items: newItems, summary: { estimated_total: total } });
            return;
        }

        try {
            const response = await cartService.addItem({ product_id: productId, variant, customization, quantity });
            setCart(response.data.data);
            return response.data.data;
        } catch (error) {
            console.error('Error adding item:', error);
            throw error;
        }
    };

    const updateItem = async (itemId, quantity) => {
        if (!isAuthenticated) {
            const newItems = cart.items.map(item =>
                item._id === itemId ? { ...item, quantity } : item
            );
            saveLocalCart({ ...cart, items: newItems });
            return;
        }

        try {
            const response = await cartService.updateItem(itemId, { quantity });
            setCart(response.data.data);
        } catch (error) {
            console.error('Error updating item:', error);
            throw error;
        }
    };

    const removeItem = async (itemId) => {
        if (!isAuthenticated) {
            const newItems = cart.items.filter(item => item._id !== itemId);
            saveLocalCart({ ...cart, items: newItems });
            return;
        }

        try {
            const response = await cartService.removeItem(itemId);
            setCart(response.data.data);
        } catch (error) {
            console.error('Error removing item:', error);
            throw error;
        }
    };

    const applyDiscount = async (code) => {
        if (!isAuthenticated) return; // Feature only for logged in for now

        try {
            const response = await cartService.applyDiscount(code);
            setCart(response.data.data);
            return response.data.data;
        } catch (error) {
            console.error('Error applying discount:', error);
            throw error;
        }
    };

    const clearCart = async () => {
        if (!isAuthenticated) {
            saveLocalCart({ items: [], summary: { estimated_total: 0 } });
            return;
        }

        try {
            await cartService.clearCart();
            setCart(null);
        } catch (error) {
            console.error('Error clearing cart:', error);
            throw error;
        }
    };

    const cartCount = cart?.items?.length || 0;
    const cartTotal = cart?.summary?.estimated_total || 0;

    return (
        <CartContext.Provider
            value={{ cart, loading, cartCount, cartTotal, addItem, updateItem, removeItem, applyDiscount, clearCart, loadCart }}
        >
            {children}
        </CartContext.Provider>
    );
};
