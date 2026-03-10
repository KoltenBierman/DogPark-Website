const productService = require('../services/productService');

class ProductController {
    async getProducts(req, res, next) {
        try {
            const products = await productService.getAllProducts();
            res.json(products);
        } catch (error) {
            next(error);
        }
    }

    async getProductById(req, res, next) {
        try {
            const product = await productService.getProductById(req.params.id);
            res.json(product);
        } catch (error) {
            if (error.message === 'Product not found') {
                return res.status(404).json({ message: error.message });
            }
            next(error);
        }
    }
}

module.exports = new ProductController();
