import jwt from 'jsonwebtoken';
import pool from '../db.js';
import { jwtSecret } from '../services/session.js';

async function authMiddleware(req, res, next) {
    const token = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1] || req.cookies?.token;  // read the cookie
    if (!token) {
        return res.status(401).json({ loggedIn: false, message: 'No token provided' });
    }
    try {
        const decoded = jwt.verify(token, jwtSecret());

        // Backward compatibility for tokens generated before 'id' was added
        if (!decoded.id && decoded.email) {
            const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [decoded.email]);
            if (rows.length > 0) {
                decoded.id = rows[0].id;
            }
        }

        if (!decoded.id) return res.status(401).json({ message: 'Invalid session' });
        req.user = decoded; // Attach the decoded payload (like {id, email, name}) to the request object
        next();
    } catch (err) {
        return res.status(401).json({ loggedIn: false, message: 'Invalid token' });
    }
}
export default authMiddleware;
