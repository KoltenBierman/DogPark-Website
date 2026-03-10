const db = require('../config/db');

class OrderService {
    async createOrder(userId, items) {
        if (!items || items.length === 0) {
            throw new Error('Order must contain items');
        }

        let total = 0;
        const productsToOrder = [];
        
        // Validation and pricing
        for (const item of items) {
            const products = await db.query('SELECT * FROM products WHERE id = ?', [item.productId]);
            if (products.length === 0) {
                throw new Error(`Product ID ${item.productId} not found`);
            }
            const product = products[0];
            total += product.price * item.quantity;
            productsToOrder.push({
                productId: product.id,
                quantity: item.quantity,
                price: product.price
            });
        }

        // Insert Order
        const orderResult = await db.query(
            'INSERT INTO orders (user_id, total_price, status) VALUES (?, ?, ?)',
            [userId, total, 'COMPLETED'] // Auto-complete for this cyber range lab
        );
        const orderId = Number(orderResult.insertId);

        // Insert Order Items
        for (const p of productsToOrder) {
            await db.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price_at_time) VALUES (?, ?, ?, ?)',
                [orderId, p.productId, p.quantity, p.price]
            );
        }

        return { orderId, total, status: 'COMPLETED' };
    }

    async getUserOrders(userId) {
        const orders = await db.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);
        
        for (let order of orders) {
            const items = await db.query(
                `SELECT oi.*, p.name 
                 FROM order_items oi 
                 JOIN products p ON oi.product_id = p.id 
                 WHERE order_id = ?`, 
                [order.id]
            );
            order.items = items;
        }
        
        return orders;
    }
}

module.exports = new OrderService();
