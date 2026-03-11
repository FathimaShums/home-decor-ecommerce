const Footer = () => {
    return (
        <footer className="bg-gradient-to-r from-gray-800 to-gray-900 text-white mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div>
                        <h3 className="text-xl font-display font-bold mb-4">Ceylon Home Decor</h3>
                        <p className="text-gray-400">Premium home  furnishings and decor from Sri Lanka</p>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-4">Shop</h4>
                        <ul className="space-y-2 text-gray-400">
                            <li><a href="/products?category=furniture" className="hover:text-white transition-colors">Furniture</a></li>
                            <li><a href="/products?category=lighting" className="hover:text-white transition-colors">Lighting</a></li>
                            <li><a href="/products?category=wall-art" className="hover:text-white transition-colors">Wall Art</a></li>
                            <li><a href="/products?category=textiles" className="hover:text-white transition-colors">Textiles</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-4">Customer Service</h4>
                        <ul className="space-y-2 text-gray-400">
                            <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Shipping Info</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Returns</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">FAQs</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-4">Connect</h4>
                        <p className="text-gray-400 mb-4">Subscribe to our newsletter for updates and exclusive offers.</p>
                        <div className="flex">
                            <input type="email" placeholder="Your email" className="px-4 py-2 rounded-l-lg text-gray-900 flex-grow" />
                            <button className="bg-primary-500 hover:bg-primary-600 px-4 py-2 rounded-r-lg transition-colors">
                                Subscribe
                            </button>
                        </div>
                    </div>
                </div>
                <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
                    <p>&copy; 2026 Ceylon Home Decor. All rights reserved. | MERN E-Commerce Platform</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
