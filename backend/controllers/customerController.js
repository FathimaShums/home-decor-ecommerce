const Customer = require('../models/Customer');

// @desc    Register new customer
// @route   POST /api/customers/register
// @access  Public
exports.register = async (req, res, next) => {
    try {
        const { email, password, profile } = req.body;

        const customer = await Customer.create({
            email,
            password,
            profile,
        });

        const token = customer.getSignedJwtToken();

        res.status(201).json({
            success: true,
            token,
            data: {
                id: customer._id,
                email: customer.email,
                role: customer.role,
                profile: customer.profile,
            },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Login customer
// @route   POST /api/customers/login
// @access  Public
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find customer with password field
        const customer = await Customer.findOne({ email }).select('+password');

        if (!customer) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }

        // Check password
        const isMatch = await customer.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials',
            });
        }

        const token = customer.getSignedJwtToken();

        res.status(200).json({
            success: true,
            token,
            data: {
                id: customer._id,
                email: customer.email,
                role: customer.role,
                profile: customer.profile,
            },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get current customer profile
// @route   GET /api/customers/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
    try {
        const customer = await Customer.findById(req.user._id);

        res.status(200).json({
            success: true,
            data: customer,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update customer profile
// @route   PUT /api/customers/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
    try {
        const fieldsToUpdate = {
            profile: req.body.profile,
            preferences: req.body.preferences,
        };

        const customer = await Customer.findByIdAndUpdate(req.user._id, fieldsToUpdate, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({
            success: true,
            data: customer,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add product to wishlist
// @route   POST /api/customers/wishlist
// @access  Private
exports.addToWishlist = async (req, res, next) => {
    try {
        const { product_id } = req.body;

        const customer = await Customer.findById(req.user._id);

        // Check if product already in wishlist
        const exists = customer.wishlist.some(
            (item) => item.product_id.toString() === product_id
        );

        if (exists) {
            return res.status(400).json({
                success: false,
                message: 'Product already in wishlist',
            });
        }

        customer.wishlist.push({ product_id });
        await customer.save();

        res.status(200).json({
            success: true,
            data: customer.wishlist,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Remove product from wishlist
// @route   DELETE /api/customers/wishlist/:productId
// @access  Private
exports.removeFromWishlist = async (req, res, next) => {
    try {
        const customer = await Customer.findById(req.user._id);

        customer.wishlist = customer.wishlist.filter(
            (item) => item.product_id.toString() !== req.params.productId
        );

        await customer.save();

        res.status(200).json({
            success: true,
            data: customer.wishlist,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get wishlist
// @route   GET /api/customers/wishlist
// @access  Private
exports.getWishlist = async (req, res, next) => {
    try {
        const customer = await Customer.findById(req.user._id).populate('wishlist.product_id');

        res.status(200).json({
            success: true,
            data: customer.wishlist,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add to browse history
// @route   POST /api/customers/browse-history
// @access  Private
exports.addToBrowseHistory = async (req, res, next) => {
    try {
        const { product_id, view_duration } = req.body;

        const customer = await Customer.findById(req.user._id);

        customer.browse_history.push({
            product_id,
            view_duration,
            viewed_at: new Date(),
        });

        await customer.save();

        res.status(200).json({
            success: true,
            message: 'Browse history updated',
        });
    } catch (error) {
        next(error);
    }
};
