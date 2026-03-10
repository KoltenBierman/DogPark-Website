const db = require('../config/db');
const bcrypt = require('bcrypt');
const { generateToken } = require('../utils/authMiddleware');

class AuthService {
    async register(username, password) {
        // Check if user exists
        const existingUsers = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        if (existingUsers.length > 0) {
            throw new Error('User already exists');
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Insert user
        const result = await db.query(
            'INSERT INTO users (username, password_hash) VALUES (?, ?)',
            [username, passwordHash]
        );

        // Fetch new user to return token
        const newUser = await db.query('SELECT id, username FROM users WHERE id = ?', [Number(result.insertId)]);
        const user = newUser[0];
        
        return {
            id: user.id,
            username: user.username,
            token: generateToken(user.id, user.username)
        };
    }

    async login(username, password) {
        // Find user
        const users = await db.query('SELECT * FROM users WHERE username = ?', [username]);
        if (users.length === 0) {
            throw new Error('Invalid credentials');
        }

        const user = users[0];

        // Match password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            throw new Error('Invalid credentials');
        }

        return {
            id: user.id,
            username: user.username,
            token: generateToken(user.id, user.username)
        };
    }
}

module.exports = new AuthService();
