const orderService = require('../services/orderService');

class OrderController {
    async createOrder(req, res, next) {
        try {
            const { items } = req.body;
            // req.user is set by authMiddleware
            const orderData = await orderService.createOrder(req.user.id, items);
            res.status(201).json(orderData);
        } catch (error) {
            next(error);
        }
    }

    async getUserOrders(req, res, next) {
        try {
            const orders = await orderService.getUserOrders(req.user.id);
            res.json(orders);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new OrderController();
