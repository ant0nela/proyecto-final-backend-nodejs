import jwt from 'jsonwebtoken';

export const generateToken = (userData) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET no está configurado.');
    }

    return jwt.sign(
        {
            id: userData.id,
            tokenVersion: userData.tokenVersion,
        },
        secret,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
    );
}