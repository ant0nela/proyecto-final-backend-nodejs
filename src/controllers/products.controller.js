import {
    createProductService,
    deleteProductService,
    updateProductService,
} from '../services/products.services.js';

const isProductPayload = (value) => value !== null
    && typeof value === 'object'
    && !Array.isArray(value);

export const createProduct = async (req, res) => {
    if (!isProductPayload(req.body)) {
        return res.status(400).json({ message: 'El cuerpo debe contener los datos del producto.' });
    }

    try {
        const product = await createProductService(req.body);
        return res.status(201).json({ message: 'Producto creado', data: product });
    } catch (error) {
        console.error('Error al crear el producto:', error);
        return res.status(500).json({ message: 'No se pudo crear el producto.' });
    }
};

export const updateProduct = async (req, res) => {
    if (!isProductPayload(req.body) || Object.keys(req.body).length === 0) {
        return res.status(400).json({ message: 'Ingresá al menos un campo para actualizar.' });
    }

    try {
        const product = await updateProductService(req.params.id, req.body);
        return res.status(200).json({ message: 'Producto actualizado', data: product });
    } catch (error) {
        console.error('Error al actualizar el producto:', error);
        return res.status(500).json({ message: 'No se pudo actualizar el producto.' });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const id = await deleteProductService(req.params.id);
        return res.status(200).json({ message: 'Producto eliminado', data: { id } });
    } catch (error) {
        console.error('Error al eliminar el producto:', error);
        return res.status(500).json({ message: 'No se pudo eliminar el producto.' });
    }
};
