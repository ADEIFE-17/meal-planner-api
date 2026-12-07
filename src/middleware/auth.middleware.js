const { verifyToken } = require('../utils/jwt');
const { findUserById } = require('../models/user.model');

const authenticate = async (req, res, next) => {
    const authorization = req.headers.authorization;

    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        return res.status(401).json({
            success: false,
            message: 'Access token is required'
        });
    }

    const token = match[1];

    let decoded;

    try {
        decoded = verifyToken(token);
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired access token'
        });
    }

    const userId = Number(decoded.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0 ||
        userId > 2147483647) {
        return res.status(401).json({
            success: false,
            message: 'Invalid access token'
        });
    }

    try {
        const user = await findUserById(userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User account not found'
            });
        }

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};

module.exports = authenticate;