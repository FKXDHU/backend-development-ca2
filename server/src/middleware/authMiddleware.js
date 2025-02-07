const jwt = require('jsonwebtoken');
require('dotenv').config();

function generateToken(user) {
    return jwt.sign(
        { userId: user.user_id, username: user.username },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '12h',
            algorithm: process.env.JWT_ALGORITHM || 'HS384'
        }
    );
}

function verifyToken(req, res, next) {
    if (req.path.startsWith("/auth/")) {
        return next(); // ✅ Skip verification for auth routes
    }

    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(403).json({ message: "No token provided or invalid format" });
    }

    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: [process.env.JWT_ALGORITHM || 'HS384']
        });
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Unauthorized: Invalid or expired token" });
    }
}

module.exports = { generateToken, verifyToken };