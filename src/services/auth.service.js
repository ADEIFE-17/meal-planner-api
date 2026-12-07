const bcrypt = require('bcrypt');

const {
    findUserByEmail,
    createUser
} = require('../models/user.model');

const { generateToken } = require('../utils/jwt');

const registerUser = async (name, email, password) => {
    const existingUser = await findUserByEmail(email);

    if (existingUser) {
        const error = new Error('Email is already registered');
        error.status = 409;
        throw error;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    let user;

    try {
        user = await createUser(name, email, passwordHash);
    } catch (error) {
        if (error.code === '23505') {
            const conflict = new Error('Email is already registered');
            conflict.status = 409;
            throw conflict;
        }

        throw error;
    }

    const token = generateToken(user.id);

    return {
        user,
        token
    };
};

const loginUser = async (email, password) => {
    const user = await findUserByEmail(email);

    if (!user) {
        const error = new Error('Invalid email or password');
        error.status = 401;
        throw error;
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!isPasswordValid) {
        const error = new Error('Invalid email or password');
        error.status = 401;
        throw error;
    }

    const token = generateToken(user.id);

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            created_at: user.created_at
        },
        token
    };
};

module.exports = {
    registerUser,
    loginUser
};