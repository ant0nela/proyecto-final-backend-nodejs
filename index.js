import express from "express";
import http from "node:http";
import cors from "cors";
import bodyParser from "body-parser";
import rutasProductos from "./src/routes/products.routes.js";
import authRouter from './src/routes/auth.routes.js';

const app = express();

app.use(cors({
    origin: "*"
}));

app.use(bodyParser.json());

app.use((req, res, next) => {
    console.log(`Datos recibidos: ${req.method} ${req.url}`);
    next();
})

app.use('/auth', authRouter);
app.use("/api", rutasProductos);

app.get("/bienvenida", (req, res) => {
    res.type("html").send(`
        <!DOCTYPE html>
        <html lang="es">
            <head><meta charset="UTF-8"><title>Bienvenida</title></head>
            <body><h1>¡Bienvenido/a!</h1></body>
        </html>
    `);
});

app.get("/usuarios", (req, res) => {
    res.json([
        { id: 1, nombre: "Ana" },
        { id: 2, nombre: "Luis" }
    ]);
});

app.get("/ping", (req, res) => {
    res.type("text/plain").send("/pong");
});

app.use((req, res, next) => {
    //console.log("test")
    res.status(404).json({
        error: "404 ruta no encontrada",
        mensaje: `el recurso ${req.url} no existe`
    })
})

const PORT = 3000;

const server = http.createServer(app);

server.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);
});