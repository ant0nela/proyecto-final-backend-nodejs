import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { isDatabaseConnected } from '../data/mongodb.js';

export const verifyToken = async (req, res, next) => {
    if (!process.env.JWT_SECRET) {
        return res.status(503).json({ message: 'La autenticación no está configurada: falta JWT_SECRET.' });
    }
    if (!isDatabaseConnected()) {
        return res.status(503).json({ message: 'La autenticación no está disponible porque MongoDB no está conectado.' });
    }

    const authorization = req.headers.authorization;
    const [scheme, token] = authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Se requiere un token Bearer válido.' });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        if (typeof payload === 'string' || typeof payload.id !== 'string') {
            return res.status(401).json({ message: 'El token no es válido.' });
        }

        const user = await User.findById(payload.id).select('name email tokenVersion');
        if (!user || payload.tokenVersion !== user.tokenVersion) {
            return res.status(401).json({ message: 'El token no es válido o la sesión expiró.' });
        }

        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            tokenVersion: user.tokenVersion,
        };
        return next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'El token no es válido o expiró.' });
        }

        console.error('Error al validar el token:', error);
        return res.status(500).json({ message: 'No se pudo validar la sesión.' });
    }
};

export const authentication = verifyToken;
