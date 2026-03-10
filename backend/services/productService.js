const db = require('../config/db');

class ProductService {
    async getAllProducts() {
        const products = await db.query('SELECT * FROM products');
        return products;
    }

    async getProductById(id) {
        const products = await db.query('SELECT * FROM products WHERE id = ?', [id]);
        if (products.length === 0) {
            throw new Error('Product not found');
        }
        return products[0];
    }
}

module.exports = new ProductService();
