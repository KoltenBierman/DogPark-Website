const authService = require('../services/authService');

class AuthController {
    async register(req, res, next) {
        try {
            const { username, password } = req.body;
            if (!username || !password) {
                return res.status(400).json({ message: 'Username and password are required' });
            }
            const data = await authService.register(username, password);
            res.status(201).json(data);
        } catch (error) {
            if (error.message === 'User already exists') {
                return res.status(409).json({ message: error.message });
            }
            next(error);
        }
    }

    async login(req, res, next) {
        try {
            const { username, password } = req.body;
            if (!username || !password) {
                return res.status(400).json({ message: 'Username and password are required' });
            }
            const data = await authService.login(username, password);
            res.status(200).json(data);
        } catch (error) {
            if (error.message === 'Invalid credentials') {
                return res.status(401).json({ message: error.message });
            }
            next(error);
        }
    }
}

module.exports = new AuthController();
