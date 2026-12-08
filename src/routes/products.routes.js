import express from 'express';
import { getAllProductsService, getProductService } from '../services/products.services.js';

const router = express.Router();

router.get('/products', async (req, res) => {
    try {
        const category = typeof req.query.category === 'string' ? req.query.category : undefined;
        const products = await getAllProductsService(category);
        res.status(200).json({ message: 'Productos encontrados', data: products });
    } catch (error) {
        console.error('Error al obtener los productos:', error);
        res.status(500).json({ message: 'No se pudieron obtener los productos' });
    }
});

router.get('/products/:id', async (req, res) => {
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

router.post('/products', (req, res) => {
    res.send('Producto creado');
});

export default router;