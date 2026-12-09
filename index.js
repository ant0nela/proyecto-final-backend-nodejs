import 'dotenv/config';
import express from "express";
import http from "node:http";
import cors from "cors";
import bodyParser from "body-parser";
import productsRouter from './src/routes/products.routes.js';
import authRouter from './src/routes/auth.routes.js';
import { connectDatabase } from './src/data/mongodb.js';

const app = express();

app.use(cors({
    origin: "*"
}));

app.use(bodyParser.json());

app.use((req, res, next) => {
    console.log(`Datos recibidos: ${req.method} ${req.url}`);
    next();
})

app.get('/config.js', (req, res) => {
    res
        .type('application/javascript')
        .set('Cache-Control', 'no-store')
        .send(`window.APP_CONFIG = ${JSON.stringify({ apiBaseUrl: process.env.API_BASE_URL ?? '' })};`);
});

app.use(express.static('public'));

app.get('/', (req, res) => {
    res.redirect(302, '/index.html');
});

app.use("/api", productsRouter);
app.use("/api/auth", authRouter);

app.get("/bienvenida", (req, res) => {
    res.type("html").send(`
        <!DOCTYPE html>
        <html lang="es">
            <head><meta charset="UTF-8"><title>Bienvenida</title></head>
            <body><h1>¡Bienvenido/a!</h1></body>
        </html>
    `);
});

app.get("/users", (req, res) => {
    res.json([
        { id: 1, nombre: "Ana" },
        { id: 2, nombre: "Luis" }
    ]);
});

app.use((req, res, next) => {
    //console.log("test")
    res.status(404).json({
        error: "404 ruta no encontrada",
        mensaje: `El recurso ${req.url} no existe`
    })
})

const PORT = 3000;

const server = http.createServer(app);

void connectDatabase();

server.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);
});