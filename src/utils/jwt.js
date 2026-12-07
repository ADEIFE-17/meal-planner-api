const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
    return jwt.sign(
        { sub: String(userId) },
        process.env.JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: process.env.JWT_EXPIRES_IN || '1d'
        }
    );
};

const verifyToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ['HS256']
    });
};

module.exports = {
    generateToken,
    verifyToken
};