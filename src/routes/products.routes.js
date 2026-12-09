import express from 'express';
import { getAllProductsService, getProductService } from '../services/products.services.js';
import { authentication } from '../middlewares/authentication.js';
import { createProduct, deleteProduct, updateProduct } from '../controllers/products.controller.js';

const routes = express.Router();

routes.get('/products', async (req, res) => {
    try {
        const category = typeof req.query.category === 'string' ? req.query.category : undefined;
        const products = await getAllProductsService(category);
        res.status(200).json({ message: 'Productos encontrados', data: products });
    } catch (error) {
        console.error('Error al obtener los productos:', error);
        res.status(500).json({ message: 'No se pudieron obtener los productos' });
    }
});

routes.get('/products/:id', async (req, res) => {
    try {
        const product = await getProductService(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }
        res.status(200).json({ message: 'Producto encontrado', data: product });
    } catch (error) {
        console.error('Error al obtener el producto:', error);
        res.status(500).json({ message: 'No se pudo obtener el producto' });
    }
});

routes.post('/products', authentication, createProduct);

routes.put('/products/:id', authentication, updateProduct);

routes.delete('/products/:id', authentication, deleteProduct);

export default routes;