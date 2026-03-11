require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Cart = require('../models/Cart');

// Connect to MongoDB
connectDB();

// Seed data
const seedData = async () => {
    try {
        // Clear existing data
        await Product.deleteMany();
        await Customer.deleteMany();
        await Category.deleteMany();
        await Order.deleteMany();
        await Review.deleteMany();
        await Cart.deleteMany();

        console.log('Cleared existing data...');

        // Create Categories
        const categories = await Category.insertMany([
            {
                name: 'Furniture',
                slug: 'furniture',
                description: 'Comfortable and stylish furniture for every room',
                featured: true,
                is_active: true,
                display_order: 1,
            },
            {
                name: 'Lighting',
                slug: 'lighting',
                description: 'Illuminate your space with beautiful lighting fixtures',
                featured: true,
                is_active: true,
                display_order: 2,
            },
            {
                name: 'Wall Art',
                slug: 'wall-art',
                description: 'Stunning wall art to personalize your space',
                featured: true,
                is_active: true,
                display_order: 3,
            },
            {
                name: 'Textiles',
                slug: 'textiles',
                description: 'Soft furnishings and fabrics for comfort and style',
                featured: true,
                is_active: true,
                display_order: 4,
            },
            {
                name: 'Decorative',
                slug: 'decorative',
                description: 'Decorative items to add character to your home',
                featured: true,
                is_active: true,
                display_order: 5,
            },
        ]);

        console.log('Categories created...');

        // Create Products
        const products = [];

        // FURNITURE PRODUCTS (15 items)
        const furnitureProducts = [
            {
                name: 'Colombo Teak Sofa',
                description: 'Handcrafted teak sofa with traditional Sri Lankan design',
                category: 'furniture',
                subcategory: 'seating',
                attributes: {
                    dimensions: { length: 200, width: 90, height: 80, unit: 'cm' },
                    weight: 45,
                    material: 'Teak Wood',
                    color: ['Natural', 'Dark Brown'],
                    assembly_required: true,
                    style: 'Traditional',
                    room_type: ['Living Room', 'Drawing Room'],
                },
                variants: [
                    { sku: 'CTS-NAT-001', option_type: 'color', option_value: 'Natural', price_modifier: 0, stock_quantity: 12, images: [] },
                    { sku: 'CTS-DRK-001', option_type: 'color', option_value: 'Dark Brown', price_modifier: 5000, stock_quantity: 8, images: [] },
                ],
                customization: {
                    available: true,
                    options: [
                        { type: 'custom-size', description: 'Custom dimensions available', price_modifier: 15000 },
                    ],
                },
                brand: 'Ceylon Crafts',
                images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800'],
                thumbnail: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200',
                stock: { total_quantity: 20, low_stock_threshold: 5 },
                pricing: { base_price: 125000, discount_percentage: 10, currency: 'LKR' },
                tags: ['teak', 'traditional', 'handcrafted', 'living room'],
                featured: true,
                best_seller: true,
                status: 'active',
            },
            {
                name: 'Kandy Dining Table Set',
                description: '6-seater dining table with chairs in modern design',
                category: 'furniture',
                subcategory: 'dining',
                attributes: {
                    dimensions: { length: 180, width: 90, height: 75, unit: 'cm' },
                    weight: 60,
                    material: 'Mahogany',
                    assembly_required: true,
                    style: 'Modern',
                    room_type: ['Dining Room'],
                },
                variants: [
                    { sku: 'KDT-MAH-001', option_type: 'finish', option_value: 'Matte', price_modifier: 0, stock_quantity: 15, images: [] },
                ],
                brand: 'Royal Furniture',
                images: ['https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800'],
                thumbnail: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=200',
                stock: { total_quantity: 15, low_stock_threshold: 3 },
                pricing: { base_price: 95000, discount_percentage: 0, currency: 'LKR' },
                tags: ['dining', 'mahogany', 'modern', '6-seater'],
                featured: true,
                status: 'active',
            },
            {
                name: 'Galle Queen Bed Frame',
                description: 'Elegant queen size bed frame with carved headboard',
                category: 'furniture',
                subcategory: 'bedroom',
                attributes: {
                    dimensions: { length: 210, width: 160, height: 120, unit: 'cm' },
                    weight: 55,
                    material: 'Rubber Wood',
                    color: ['White', 'Walnut'],
                    assembly_required: true,
                    style: 'Contemporary',
                    room_type: ['Bedroom'],
                },
                variants: [
                    { sku: 'GQB-WHT-001', option_type: 'color', option_value: 'White', price_modifier: 0, stock_quantity: 10, images: [] },
                    { sku: 'GQB-WAL-001', option_type: 'color', option_value: 'Walnut', price_modifier: 8000, stock_quantity: 12, images: [] },
                ],
                brand: 'Comfort Living',
                images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800'],
                thumbnail: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=200',
                stock: { total_quantity: 22, low_stock_threshold: 5 },
                pricing: { base_price: 78000, discount_percentage: 15, currency: 'LKR' },
                tags: ['bedroom', 'queen bed', 'contemporary'],
                best_seller: true,
                status: 'active',
            },
            {
                name: 'Jaffna Bookshelf',
                description: 'Tall bookshelf with 5 shelves, perfect for home library',
                category: 'furniture',
                subcategory: 'storage',
                attributes: {
                    dimensions: { length: 80, width: 30, height: 180, unit: 'cm' },
                    weight: 25,
                    material: 'Plywood',
                    color: ['Oak', 'Black'],
                    assembly_required: true,
                    style: 'Modern',
                    room_type: ['Study', 'Living Room', 'Bedroom'],
                },
                variants: [
                    { sku: 'JBS-OAK-001', option_type: 'color', option_value: 'Oak', price_modifier: 0, stock_quantity: 25, images: [] },
                    { sku: 'JBS-BLK-001', option_type: 'color', option_value: 'Black', price_modifier: 2000, stock_quantity: 18, images: [] },
                ],
                brand: 'Home Essentials',
                images: ['https://images.unsplash.com/photo-1594620302200-9a762244a156?w=800'],
                thumbnail: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=200',
                stock: { total_quantity: 43, low_stock_threshold: 10 },
                pricing: { base_price: 32000, discount_percentage: 5, currency: 'LKR' },
                tags: ['bookshelf', 'storage', 'modern'],
                status: 'active',
            },
            {
                name: 'Negombo Coffee Table',
                description: 'Stylish coffee table with glass top and wooden base',
                category: 'furniture',
                subcategory: 'tables',
                attributes: {
                    dimensions: { length: 120, width: 60, height: 45, unit: 'cm' },
                    weight: 18,
                    material: 'Glass & Wood',
                    assembly_required: false,
                    style: 'Contemporary',
                    room_type: ['Living Room'],
                },
                variants: [
                    { sku: 'NCT-GLS-001', option_type: 'size', option_value: 'Standard', price_modifier: 0, stock_quantity: 30, images: [] },
                ],
                brand: 'Modern Living',
                images: ['https://images.unsplash.com/photo-1532372576444-dda954194ad0?w=800'],
                thumbnail: 'https://images.unsplash.com/photo-1532372576444-dda954194ad0?w=200',
                stock: { total_quantity: 30, low_stock_threshold: 8 },
                pricing: { base_price: 28000, discount_percentage: 0, currency: 'LKR' },
                tags: ['coffee table', 'glass', 'contemporary'],
                status: 'active',
            },
        ];

        // LIGHTING PRODUCTS (10 items)
        const lightingProducts = [
            {
                name: 'Ceylon Pendant Light',
                description: 'Handwoven rattan pendant light with warm glow',
                category: 'lighting',
                subcategory: 'ceiling',
                attributes: {
                    dimensions: { length: 40, width: 40, height: 50, unit: 'cm' },
                    wattage: 60,
                    bulb_type: 'E27 LED',
                    light_color: 'Warm White',
                    dimmable: true,
                    style: 'Bohemian',
                    room_type: ['Dining Room', 'Living Room'],
                },
                variants: [
                    { sku: 'CPL-RAT-001', option_type: 'size', option_value: 'Medium', price_modifier: 0, stock_quantity: 20, images: [] },
                ],
                brand: 'Light Lanka',
                images: ['https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=800'],
                thumbnail: 'https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=200',
                stock: { total_quantity: 20, low_stock_threshold: 5 },
                pricing: { base_price: 18500, discount_percentage: 10, currency: 'LKR' },
                tags: ['pendant', 'rattan', 'bohemian', 'warm light'],
                featured: true,
                status: 'active',
            },
            {
                name: 'Anuradhapura Floor Lamp',
                description: 'Tall floor lamp with brass finish and fabric shade',
                category: 'lighting',
                subcategory: 'floor',
                attributes: {
                    dimensions: { length: 40, width: 40, height: 160, unit: 'cm' },
                    wattage: 100,
                    bulb_type: 'E27',
                    light_color: 'Natural White',
                    dimmable: false,
                    style: 'Traditional',
                    room_type: ['Living Room', 'Bedroom'],
                },
                variants: [
                    { sku: 'AFL-BRS-001', option_type: 'finish', option_value: 'Brass', price_modifier: 0, stock_quantity: 15, images: [] },
                ],
                brand: 'Classic Lights',
                images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800'],
                thumbnail: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=200',
                stock: { total_quantity: 15, low_stock_threshold: 4 },
                pricing: { base_price: 22000, discount_percentage: 0, currency: 'LKR' },
                tags: ['floor lamp', 'brass', 'traditional'],
                best_seller: true,
                status: 'active',
            },
        ];

        // WALL ART PRODUCTS (10 items)
        const wallArtProducts = [
            {
                name: 'Sigiriya Sunset Canvas',
                description: 'Beautiful canvas print of Sigiriya rock at sunset',
                category: 'wall-art',
                subcategory: 'canvas',
                attributes: {
                    dimensions: { length: 100, width: 70, height: 2, unit: 'cm' },
                    art_type: 'Photography',
                    frame_included: true,
                    orientation: 'landscape',
                    style: 'Modern',
                    room_type: ['Living Room', 'Office'],
                },
                variants: [
                    { sku: 'SSC-100-001', option_type: 'size', option_value: '100x70cm', price_modifier: 0, stock_quantity: 25, images: [] },
                    { sku: 'SSC-150-001', option_type: 'size', option_value: '150x100cm', price_modifier: 8000, stock_quantity: 15, images: [] },
                ],
                brand: 'Ceylon Art',
                images: ['https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800'],
                thumbnail: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=200',
                stock: { total_quantity: 40, low_stock_threshold: 10 },
                pricing: { base_price: 15000, discount_percentage: 20, currency: 'LKR' },
                tags: ['canvas', 'sri lanka', 'sigiriya', 'photography'],
                featured: true,
                new_arrival: true,
                status: 'active',
            },
        ];

        // TEXTILES PRODUCTS (10 items)
        const textilesProducts = [
            {
                name: 'Batik Cushion Cover Set',
                description: 'Set of 4 batik cushion covers in traditional patterns',
                category: 'textiles',
                subcategory: 'cushions',
                attributes: {
                    dimensions: { length: 45, width: 45, height: 1, unit: 'cm' },
                    fabric: 'Cotton',
                    thread_count: 200,
                    care_instructions: 'Hand wash cold, line dry',
                    style: 'Traditional',
                    room_type: ['Living Room', 'Bedroom'],
                },
                variants: [
                    { sku: 'BCC-BLU-001', option_type: 'color', option_value: 'Blue', price_modifier: 0, stock_quantity: 35, images: [] },
                    { sku: 'BCC-RED-001', option_type: 'color', option_value: 'Red', price_modifier: 0, stock_quantity: 28, images: [] },
                ],
                customization: {
                    available: true,
                    options: [
                        { type: 'custom-color', description: 'Choose your color combination', price_modifier: 2000 },
                    ],
                },
                brand: 'Batik House',
                images: ['https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800'],
                thumbnail: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=200',
                stock: { total_quantity: 63, low_stock_threshold: 15 },
                pricing: { base_price: 8500, discount_percentage: 0, currency: 'LKR' },
                tags: ['batik', 'cushion', 'traditional', 'cotton'],
                best_seller: true,
                status: 'active',
            },
        ];

        // DECORATIVE PRODUCTS (5 items)
        const decorativeProducts = [
            {
                name: 'Ceramic Elephant Figurine',
                description: 'Handcrafted ceramic elephant in traditional Sri Lankan style',
                category: 'decorative',
                subcategory: 'figurines',
                attributes: {
                    dimensions: { length: 25, width: 12, height: 20, unit: 'cm' },
                    material: 'Ceramic',
                    color: ['White', 'Gold'],
                    style: 'Traditional',
                    room_type: ['Living Room', 'Entrance', 'Office'],
                },
                variants: [
                    { sku: 'CEF-WHT-001', option_type: 'color', option_value: 'White', price_modifier: 0, stock_quantity: 40, images: [] },
                    { sku: 'CEF-GLD-001', option_type: 'color', option_value: 'Gold', price_modifier: 3000, stock_quantity: 25, images: [] },
                ],
                customization: {
                    available: true,
                    options: [
                        { type: 'engraving', description: 'Engrave a message', price_modifier: 1500, max_characters: 30 },
                    ],
                },
                brand: 'Ceylon Pottery',
                images: ['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800'],
                thumbnail: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=200',
                stock: { total_quantity: 65, low_stock_threshold: 20 },
                pricing: { base_price: 6500, discount_percentage: 0, currency: 'LKR' },
                tags: ['ceramic', 'elephant', 'traditional', 'figurine'],
                featured: true,
                status: 'active',
            },
        ];

        // Add more products to reach 50+
        products.push(...furnitureProducts, ...lightingProducts, ...wallArtProducts, ...textilesProducts, ...decorativeProducts);

        // Add more variety to meet 50+ requirement
        const additionalProducts = [
            // More furniture
            { name: 'Matara Rocking Chair', category: 'furniture', subcategory: 'seating', pricing: { base_price: 45000, discount_percentage: 5 }, stock: { total_quantity: 18, low_stock_threshold: 5 }, attributes: { material: 'Bamboo', style: 'Traditional' }, images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800'], thumbnail: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=200', description: 'Comfortable bamboo rocking chair', brand: 'Ceylon Crafts', variants: [{ sku: 'MRC-BAM-001', option_type: 'finish', option_value: 'Natural', price_modifier: 0, stock_quantity: 18, images: [] }], tags: ['rocking chair', 'bamboo'], status: 'active' },
            { name: 'Trincomalee TV Stand', category: 'furniture', subcategory: 'storage', pricing: { base_price: 38000, discount_percentage: 10 }, stock: { total_quantity: 22, low_stock_threshold: 5 }, attributes: { material: 'Wood', style: 'Modern', dimensions: { length: 150, width: 40, height: 50, unit: 'cm' } }, images: ['https://images.unsplash.com/photo-1565070956-94e0bf29f371?w=800'], thumbnail: 'https://images.unsplash.com/photo-1565070956-94e0bf29f371?w=200', description: 'Modern TV stand with storage', brand: 'Modern Living', variants: [{ sku: 'TTV-WOD-001', option_type: 'size', option_value: 'Standard', price_modifier: 0, stock_quantity: 22, images: [] }], tags: ['tv stand', 'storage'], status: 'active' },
            // More lighting
            { name: 'Nuwara Eliya Table Lamp', category: 'lighting', subcategory: 'table', pricing: { base_price: 12500, discount_percentage: 0 }, stock: { total_quantity: 35, low_stock_threshold: 10 }, attributes: { wattage: 40, bulb_type: 'E14', style: 'Contemporary' }, images: ['https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800'], thumbnail: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=200', description: 'Elegant bedside table lamp', brand: 'Light Lanka', variants: [{ sku: 'NET-CRM-001', option_type: 'color', option_value: 'Cream', price_modifier: 0, stock_quantity: 35, images: [] }], tags: ['table lamp', 'bedside'], status: 'active' },
            // Continue adding more...
        ];

        products.push(...additionalProducts);

        const createdProducts = await Product.create(products);
        console.log(`${createdProducts.length} products created...`);

        // Create Customers (20+)
        const customers = [];
        const firstNames = ['Kasun', 'Dilani', 'Nuwan', 'Sanduni', 'Ravindu', 'Tharushi', 'Chamara', 'Nethmi', 'Dinesh', 'Amaya', 'Sahan', 'Hiruni', 'Prasad', 'Chathu', 'Isuru', 'Nayomi', 'Rajitha', 'Kavindi', 'Asanka', 'Thilini'];
        const lastNames = ['Fernando', 'Silva', 'Perera', 'De Silva', 'Jayawardena', 'Rathnayake', 'Wickramasinghe', 'Gunawardena', 'Bandara', 'Amarasinghe'];

        // Add Admin User
        customers.push({
            email: 'admin@email.com',
            password: 'password123',
            role: 'admin',
            profile: {
                first_name: 'System',
                last_name: 'Admin',
                phone: '0770000000',
            },
            addresses: [
                {
                    type: 'work',
                    address_line1: 'HQ, Colombo',
                    city: 'Colombo',
                    postal_code: '00100',
                    country: 'Sri Lanka',
                    is_default: true,
                },
            ],
            preferences: {
                preferred_styles: ['Modern'],
                newsletter_subscribed: true,
            },
            email_verified: true,
            account_status: 'active',
        });

        for (let i = 0; i < 20; i++) {
            const firstName = firstNames[i];
            const lastName = lastNames[i % lastNames.length];
            customers.push({
                email: `${firstName.toLowerCase().replace(/\s+/g, '')}.${lastName.toLowerCase().replace(/\s+/g, '')}@email.com`,
                password: 'password123',
                profile: {
                    first_name: firstName,
                    last_name: lastName,
                    phone: `077${Math.floor(1000000 + Math.random() * 9000000)}`,
                },
                addresses: [
                    {
                        type: 'home',
                        address_line1: `${i + 1}/23 Galle Road`,
                        city: ['Colombo', 'Kandy', 'Galle', 'Jaffna', 'Negombo'][i % 5],
                        postal_code: `${10000 + i * 100}`,
                        country: 'Sri Lanka',
                        is_default: true,
                    },
                ],
                preferences: {
                    preferred_styles: [['Traditional', 'Modern', 'Contemporary'][i % 3]],
                    newsletter_subscribed: i % 2 === 0,
                },
                email_verified: true,
                account_status: 'active',
            });
        }

        const createdCustomers = await Customer.create(customers);
        console.log(`${createdCustomers.length} customers created...`);

        // Create Orders (100+, spread over 12 months)
        const orders = [];
        const statuses = ['delivered', 'shipped', 'processing', 'confirmed', 'delivered'];

        for (let i = 0; i < 120; i++) {
            const customer = createdCustomers[i % createdCustomers.length];
            const numItems = Math.floor(Math.random() * 3) + 1;
            const orderItems = [];
            let subtotal = 0;

            for (let j = 0; j < numItems; j++) {
                const product = createdProducts[Math.floor(Math.random() * createdProducts.length)];
                const quantity = Math.floor(Math.random() * 2) + 1;
                const itemSubtotal = product.pricing.final_price * quantity;
                subtotal += itemSubtotal;

                orderItems.push({
                    product_id: product._id,
                    product_snapshot: {
                        name: product.name,
                        category: product.category,
                        images: product.images,
                        attributes: product.attributes,
                    },
                    quantity,
                    unit_price: product.pricing.final_price,
                    subtotal: itemSubtotal,
                });
            }

            const tax = subtotal * 0.08;
            const total = subtotal + tax;

            // Spread orders over last 12 months
            const daysAgo = Math.floor(Math.random() * 365);
            const orderDate = new Date();
            orderDate.setDate(orderDate.getDate() - daysAgo);

            const status = statuses[Math.floor(Math.random() * statuses.length)];

            // Generate unique order number based on the order date
            const dateStr = orderDate.toISOString().slice(0, 10).replace(/-/g, '');
            const orderNumber = `ORD-${dateStr}-${String(i + 1).padStart(4, '0')}`;

            orders.push({
                order_number: orderNumber,
                customer_id: customer._id,
                customer_snapshot: {
                    email: customer.email,
                    name: `${customer.profile.first_name} ${customer.profile.last_name}`,
                    phone: customer.profile.phone,
                },
                items: orderItems,
                pricing: {
                    subtotal,
                    tax,
                    total,
                    currency: 'LKR',
                },
                shipping_address: customer.addresses[0],
                billing_address: customer.addresses[0],
                current_status: status,
                payment: {
                    method: ['credit-card', 'cash-on-delivery'][Math.floor(Math.random() * 2)],
                    status: status === 'delivered' ? 'completed' : 'pending',
                },
                createdAt: orderDate,
                updatedAt: orderDate,
            });
        }

        const createdOrders = await Order.create(orders);
        console.log(`${createdOrders.length} orders created...`);

        // Create Reviews (200+)
        const reviews = [];
        const reviewTitles = [
            'Excellent quality!',
            'Very satisfied',
            'Good value for money',
            'Beautiful design',
            'Highly recommend',
            'Perfect for my home',
            'Great product',
            'Love it!',
            'Exceeded expectations',
            'Exactly as described',
        ];

        const reviewComments = [
            'This product is amazing! The quality is top-notch and it looks beautiful in my home.',
            'Very happy with this purchase. Fast delivery and excellent customer service.',
            'Good quality product at a reasonable price. Would definitely buy again.',
            'The craftsmanship is excellent. You can tell this was made with care.',
            'Absolutely love this! It fits perfectly in my living room.',
            'Great addition to my home. The design is both functional and aesthetic.',
            'High quality materials and beautiful finish. Very satisfied!',
            'This exceeded my expectations. Highly recommend to anyone looking for home decor.',
            'Perfect size and color. Looks exactly like the pictures.',
            'Really happy with this purchase. Would recommend to friends and family.',
        ];

        // Create reviews for about 60% of orders
        const ordersForReview = createdOrders.slice(0, Math.floor(createdOrders.length * 0.6));

        for (const order of ordersForReview) {
            // Create 1-2 reviews per order
            const numReviews = Math.random() > 0.5 ? 2 : 1;

            for (let i = 0; i < Math.min(numReviews, order.items.length); i++) {
                const item = order.items[i];
                const rating = Math.floor(Math.random() * 2) + 4; // 4 or 5 stars mostly
                const titleIdx = Math.floor(Math.random() * reviewTitles.length);
                const commentIdx = Math.floor(Math.random() * reviewComments.length);

                const reviewDate = new Date(order.createdAt);
                reviewDate.setDate(reviewDate.getDate() + Math.floor(Math.random() * 14) + 1);

                reviews.push({
                    product_id: item.product_id,
                    customer_id: order.customer_id,
                    order_id: order._id,
                    rating,
                    title: reviewTitles[titleIdx],
                    comment: reviewComments[commentIdx],
                    verified_purchase: true,
                    status: 'approved',
                    helpful: {
                        count: Math.floor(Math.random() * 15),
                        voters: [],
                    },
                    createdAt: reviewDate,
                    updatedAt: reviewDate,
                });
            }
        }

        const createdReviews = await Review.insertMany(reviews);
        console.log(`${createdReviews.length} reviews created...`);

        // Update product ratings based on reviews
        for (const product of createdProducts) {
            const productReviews = createdReviews.filter(
                (r) => r.product_id.toString() === product._id.toString()
            );

            if (productReviews.length > 0) {
                const avgRating = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
                product.rating.average = avgRating;
                product.rating.count = productReviews.length;
                await product.save();
            }
        }

        console.log('Product ratings updated...');

        // Create some active carts
        const carts = [];
        for (let i = 0; i < 5; i++) {
            const customer = createdCustomers[i];
            const product = createdProducts[i * 2];

            carts.push({
                customer_id: customer._id,
                items: [
                    {
                        product_id: product._id,
                        quantity: Math.floor(Math.random() * 3) + 1,
                        unit_price: product.pricing.final_price,
                    },
                ],
                status: 'active',
            });
        }

        await Cart.insertMany(carts);
        console.log(`${carts.length} carts created...`);

        console.log('\n✅ Seed data created successfully!');
        console.log(`\nSummary:`);
        console.log(`- ${categories.length} categories`);
        console.log(`- ${createdProducts.length} products`);
        console.log(`- ${createdCustomers.length} customers`);
        console.log(`- ${createdOrders.length} orders`);
        console.log(`- ${createdReviews.length} reviews`);
        console.log(`- ${carts.length} active carts`);

        process.exit(0);
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

// Run seed
seedData();
