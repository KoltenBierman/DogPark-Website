const mariadb = require('mariadb');
require('dotenv').config();

const pool = mariadb.createPool({
    host: process.env.DB_HOST || '192.168.100.20',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'ecommerce_user',
    password: process.env.DB_PASSWORD || 'your_secure_password',
    database: process.env.DB_NAME || 'ecommerce_db',
    connectionLimit: 5
});

module.exports = {
    pool,
    query: async (text, params) => {
        let conn;
        try {
            conn = await pool.getConnection();
            const res = await conn.query(text, params);
            return res;
        } catch (err) {
            console.error('Database query error', err);
            throw err;
        } finally {
            if (conn) conn.end();
        }
    }
};
