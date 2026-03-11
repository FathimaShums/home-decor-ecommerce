const Product = require('../models/Product');
const { getPagination } = require('../utils/helpers');

// @desc    Create a new product
// @route   POST /api/products
// @access  Private (Admin)
exports.createProduct = async (req, res, next) => {
    try {
        const product = await Product.create(req.body);

        res.status(201).json({
            success: true,
            data: product,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all products with filters
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
    try {
        const { page, limit, skip } = getPagination(req.query.page, req.query.limit);

        // Build filter object
        const filter = { status: 'active' };

        if (req.query.category) {
            filter.category = req.query.category;
        }

        if (req.query.minPrice || req.query.maxPrice) {
            filter['pricing.final_price'] = {};
            if (req.query.minPrice) filter['pricing.final_price'].$gte = Number(req.query.minPrice);
            if (req.query.maxPrice) filter['pricing.final_price'].$lte = Number(req.query.maxPrice);
        }

        if (req.query.rating) {
            filter['rating.average'] = { $gte: Number(req.query.rating) };
        }

        if (req.query.brand) {
            filter.brand = req.query.brand;
        }

        if (req.query.tags) {
            filter.tags = { $in: req.query.tags.split(',') };
        }

        // Build sort object
        let sort = {};
        if (req.query.sort) {
            const sortField = req.query.sort;
            if (sortField === 'price-asc') sort = { 'pricing.final_price': 1 };
            else if (sortField === 'price-desc') sort = { 'pricing.final_price': -1 };
            else if (sortField === 'rating') sort = { 'rating.average': -1 };
            else if (sortField === 'newest') sort = { createdAt: -1 };
            else if (sortField === 'popular') sort = { 'rating.count': -1 };
        } else {
            sort = { createdAt: -1 };
        }

        const products = await Product.find(filter).sort(sort).limit(limit).skip(skip);

        const total = await Product.countDocuments(filter);

        res.status(200).json({
            success: true,
            count: products.length,
            total,
            page,
            pages: Math.ceil(total / limit),
            data: products,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        res.status(200).json({
            success: true,
            data: product,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Admin)
exports.updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        res.status(200).json({
            success: true,
            data: product,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Admin)
exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Search products
// @route   GET /api/products/search
// @access  Public
exports.searchProducts = async (req, res, next) => {
    try {
        const { q } = req.query;

        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Search query is required',
            });
        }

        const products = await Product.find(
            { $text: { $search: q }, status: 'active' },
            { score: { $meta: 'textScore' } }
        ).sort({ score: { $meta: 'textScore' } });

        res.status(200).json({
            success: true,
            count: products.length,
            data: products,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
exports.getFeaturedProducts = async (req, res, next) => {
    try {
        const products = await Product.find({ featured: true, status: 'active' }).limit(10);

        res.status(200).json({
            success: true,
            count: products.length,
            data: products,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get best sellers
// @route   GET /api/products/best-sellers
// @access  Public
exports.getBestSellers = async (req, res, next) => {
    try {
        const products = await Product.find({ best_seller: true, status: 'active' }).limit(10);

        res.status(200).json({
            success: true,
            count: products.length,
            data: products,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update product stock
// @route   POST /api/products/:id/stock
// @access  Private (Admin)
exports.updateStock = async (req, res, next) => {
    try {
        const { quantity } = req.body;

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        product.stock.total_quantity = quantity;
        await product.save();

        res.status(200).json({
            success: true,
            data: product,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get low stock products
// @route   GET /api/products/low-stock
// @access  Private (Admin)
exports.getLowStockProducts = async (req, res, next) => {
    try {
        const products = await Product.find({
            $or: [
                { 'stock.status': 'low-stock' },
                { 'stock.status': 'out-of-stock' }
            ]
        }).sort({ 'stock.total_quantity': 1 });

        res.status(200).json({
            success: true,
            count: products.length,
            data: products,
        });
    } catch (error) {
        next(error);
    }
};
