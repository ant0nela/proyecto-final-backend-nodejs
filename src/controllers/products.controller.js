const Product = require('../models/product.model');

const getProducts = async (req, res) => {
	try {
		const products = await Product.find();
		return res.status(200).json(products);
	} catch (error) {
		return res.status(500).json({ message: 'Error al obtener los productos' });
	}
};

const getProductById = async (req, res) => {
	try {
		const product = await Product.findById(req.params.id);
		if (!product) {
			return res.status(404).json({ message: 'Producto no encontrado' });
		}
		return res.status(200).json(product);
	} catch (error) {
		return res.status(500).json({ message: 'Error al obtener el producto' });
	}
};

const createProduct = async (req, res) => {
	try {
		const product = await Product.create(req.body);
		return res.status(201).json(product);
	} catch (error) {
		return res.status(400).json({ message: 'Error al crear el producto' });
	}
};

const updateProduct = async (req, res) => {
	try {
		const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
			new: true,
			runValidators: true,
		});
		if (!product) {
			return res.status(404).json({ message: 'Producto no encontrado' });
		}
		return res.status(200).json(product);
	} catch (error) {
		return res.status(400).json({ message: 'Error al actualizar el producto' });
	}
};

const deleteProduct = async (req, res) => {
	try {
		const product = await Product.findByIdAndDelete(req.params.id);
		if (!product) {
			return res.status(404).json({ message: 'Producto no encontrado' });
		}
		return res.status(200).json({ message: 'Producto eliminado correctamente' });
	} catch (error) {
		return res.status(500).json({ message: 'Error al eliminar el producto' });
	}
};

module.exports = {
	getProducts,
	getProductById,
	createProduct,
	updateProduct,
	deleteProduct,
};
