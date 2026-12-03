const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const createToken = (userId) =>
	jwt.sign({ id: userId }, process.env.JWT_SECRET, {
		expiresIn: process.env.JWT_EXPIRES_IN || '1d',
	});

exports.register = async (req, res, next) => {
	try {
		const { name, email, password } = req.body;

		if (!name || !email || !password) {
			return res.status(400).json({ message: 'Nombre, email y contraseña son obligatorios.' });
		}

		const existingUser = await User.findOne({ email });
		if (existingUser) {
			return res.status(409).json({ message: 'Ya existe una cuenta con ese email.' });
		}

		const hashedPassword = await bcrypt.hash(password, 10);
		const user = await User.create({ name, email, password: hashedPassword });

		return res.status(201).json({
			token: createToken(user._id),
			user: {
				id: user._id,
				name: user.name,
				email: user.email,
			},
		});
	} catch (error) {
		return next(error);
	}
};

exports.login = async (req, res, next) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({ message: 'Email y contraseña son obligatorios.' });
		}

		const user = await User.findOne({ email }).select('+password');
		const passwordMatches = user && (await bcrypt.compare(password, user.password));

		if (!passwordMatches) {
			return res.status(401).json({ message: 'Credenciales inválidas.' });
		}

		return res.status(200).json({
			token: createToken(user._id),
			user: {
				id: user._id,
				name: user.name,
				email: user.email,
			},
		});
	} catch (error) {
		return next(error);
	}
};

exports.getCurrentUser = async (req, res, next) => {
	try {
		const user = await User.findById(req.user.id).select('-password');

		if (!user) {
			return res.status(404).json({ message: 'Usuario no encontrado.' });
		}

		return res.status(200).json({ user });
	} catch (error) {
		return next(error);
	}
};
