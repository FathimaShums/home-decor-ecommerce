module.exports = {
    PORT: process.env.PORT || 5000,
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/home_decor_ecommerce',
    JWT_SECRET: process.env.JWT_SECRET || 'your_secret_key',
    JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
    NODE_ENV: process.env.NODE_ENV || 'development',
    UPLOAD_PATH: process.env.UPLOAD_PATH || './uploads',
};
