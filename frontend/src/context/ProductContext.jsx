import { createContext, useState } from 'react';

export const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
    const [filters, setFilters] = useState({
        category: '',
        minPrice: '',
        maxPrice: '',
        rating: '',
        sort: 'newest',
    });
    const [searchQuery, setSearchQuery] = useState('');

    const updateFilters = (newFilters) => {
        setFilters({ ...filters, ...newFilters });
    };

    const resetFilters = () => {
        setFilters({
            category: '',
            minPrice: '',
            maxPrice: '',
            rating: '',
            sort: 'newest',
        });
        setSearchQuery('');
    };

    return (
        <ProductContext.Provider value={{ filters, searchQuery, updateFilters, setSearchQuery, resetFilters }}>
            {children}
        </ProductContext.Provider>
    );
};
