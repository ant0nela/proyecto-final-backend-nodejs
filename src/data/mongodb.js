import mongoose from 'mongoose';

export const isDatabaseConnected = () => mongoose.connection.readyState === 1;

export const connectDatabase = async () => {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        console.warn('MongoDB no está configurado. Configure MONGODB_URI para habilitar la autenticación.');
        return;
    }

    try {
        await mongoose.connect(uri);
        console.log('Conexión con MongoDB establecida.');
    } catch {
        console.error('No se pudo conectar con MongoDB. Verifique MONGODB_URI y que el servicio esté disponible.');
    }
};
