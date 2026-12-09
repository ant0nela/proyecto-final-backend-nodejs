import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import User from '../models/user.model.js';
import { isDatabaseConnected } from '../data/mongodb.js';
import { generateToken } from '../utils/token-generation.js';

const scrypt = promisify(scryptCallback);

const scryptOptions = {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
};

const hashPassword = async (password) => {
    const salt = randomBytes(16).toString('hex');
    const hash = await scrypt(password, salt, 64, scryptOptions);
    return `scrypt$${salt}$${hash.toString('hex')}`;
};

const verifyPassword = async (password, storedHash) => {
    if (typeof storedHash !== 'string') {
        return false;
    }

    const [algorithm, salt, expectedHash] = storedHash.split('$');
    if (algorithm !== 'scrypt'
        || !/^[\da-f]{32}$/i.test(salt)
        || !/^[\da-f]{128}$/i.test(expectedHash)) {
        return false;
    }

    const expected = Buffer.from(expectedHash, 'hex');
    const actual = await scrypt(password, salt, expected.length, scryptOptions);
    return timingSafeEqual(expected, actual);
};

const authUnavailableMessage = () => {
    if (!process.env.JWT_SECRET) {
        return 'La autenticación no está configurada: falta JWT_SECRET.';
    }
    if (!isDatabaseConnected()) {
        return 'La autenticación no está disponible porque MongoDB no está conectado.';
    }
    return null;
};

const publicUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
});

export const register = async (req, res) => {
    const unavailableMessage = authUnavailableMessage();
    if (unavailableMessage) {
        return res.status(503).json({ message: unavailableMessage });
    }

    const { name, email, password } = req.body ?? {};
    if (typeof name !== 'string' || !name.trim()
        || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        || typeof password !== 'string'
        || Buffer.byteLength(password, 'utf8') < 8
        || Buffer.byteLength(password, 'utf8') > 128
        || name.trim().length > 100
        || email.trim().length > 254) {
        return res.status(400).json({
            message: 'Ingresá un nombre de hasta 100 caracteres, un email válido y una contraseña de entre 8 y 128 bytes.',
        });
    }

    try {
        const normalizedEmail = email.trim().toLowerCase();
        const hashedPassword = await hashPassword(password);
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
        });
        const token = generateToken({ id: user.id, tokenVersion: user.tokenVersion });

        return res.status(201).json({
            message: 'Usuario registrado correctamente.',
            token,
            user: publicUser(user),
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Ya existe una cuenta con ese email.' });
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: 'Los datos del usuario no son válidos.' });
        }
        console.error('Error al registrar el usuario:', error);
        return res.status(500).json({ message: 'No se pudo registrar el usuario.' });
    }
};

export const login = async (req, res) => {
    const unavailableMessage = authUnavailableMessage();
    if (unavailableMessage) {
        return res.status(503).json({ message: unavailableMessage });
    }

    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string' || !password) {
        return res.status(400).json({ message: 'Email y contraseña son obligatorios.' });
    }

    try {
        const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
        const passwordMatches = user && await verifyPassword(password, user.password);
        if (!passwordMatches) {
            return res.status(401).json({ message: 'Credenciales inválidas.' });
        }

        return res.status(200).json({
            message: 'Inicio de sesión correcto.',
            token: generateToken({ id: user.id, tokenVersion: user.tokenVersion }),
            user: publicUser(user),
        });
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        return res.status(500).json({ message: 'No se pudo iniciar sesión.' });
    }
};

export const logout = async (req, res) => {
    try {
        await User.updateOne(
            { _id: req.user.id, tokenVersion: req.user.tokenVersion },
            { $inc: { tokenVersion: 1 } },
        );
        return res.status(200).json({ message: 'Sesión cerrada correctamente.' });
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
        return res.status(500).json({ message: 'No se pudo cerrar la sesión.' });
    }
};

export const getCurrentUser = (req, res) => {
    return res.status(200).json({ user: publicUser(req.user) });
};
