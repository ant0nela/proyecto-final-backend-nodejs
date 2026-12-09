# Proyecto Final - Backend Node.js

Este repositorio corresponde al proyecto final del curso de Backend Node.js de Talento Tech, orientado al desarrollo de una API REST robusta, segura y reutilizable.

## Descripción del proyecto

La aplicación está pensada para resolver una necesidad del negocio mediante una arquitectura backend basada en Node.js. El objetivo principal es exponer endpoints para gestionar entidades del sistema, aplicar validaciones, manejar errores de forma consistente y permitir la integración con una base de datos y autenticación.

Entre las funcionalidades esperadas para este tipo de proyecto se encuentran:

- CRUD de recursos principales
- Autenticación y autorización con JWT
- Validación de entradas y manejo de errores
- Persistencia con base de datos relacional o no relacional
- Configuración por variables de entorno
- API documentada y lista para pruebas con Postman o Swagger

## Stack tecnológico

- Node.js 18+
- JavaScript / ES Modules
- Express.js
- Firebase
- dotenv
- JWT para autenticación
- nodemon (modo desarrollo)

## Requisitos previos

Antes de iniciar, asegurate de contar con:

- Node.js 18 o superior
- npm o yarn
- Un motor de base de datos disponible y accesible
- Un cliente REST para probar endpoints (Postman, Insomnia o curl)

## Instalación

1. Cloná el repositorio:

   ```bash
   git clone https://github.com/ant0nela/proyecto-final-backend-nodejs.git
   cd proyecto-final-backend-nodejs
   ```

2. Instalá las dependencias:

   ```bash
   npm install
   ```

3. Configurá las variables de entorno:

   ```bash
   cp .env.example .env
   ```

4. Editá el archivo `.env` con los valores reales de tu entorno:

   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=proyecto_final
   DB_USER=postgres
   DB_PASSWORD=postgres
   JWT_SECRET=replace-with-a-random-secret
   JWT_EXPIRES_IN=8h
   MONGODB_URI=mongodb://127.0.0.1:27017/proyecto_final
   CORS_ORIGIN=http://localhost:5173
   API_BASE_URL=http://localhost:3000
   ```

## Configuración del proyecto

Las configuraciones base se manejan con variables de entorno para facilitar el despliegue en distintos entornos.

### Variables principales

- `PORT`: puerto en el que corre la API
- `NODE_ENV`: entorno (`development`, `test`, `production`)
- `DB_HOST`: host de la base de datos
- `DB_PORT`: puerto de conexión
- `DB_NAME`: nombre de la base de datos
- `DB_USER`: usuario de la base de datos
- `DB_PASSWORD`: contraseña de la base de datos
- `JWT_SECRET`: clave privada para firmar tokens
- `JWT_EXPIRES_IN`: duración del token
- `MONGODB_URI`: cadena de conexión de MongoDB utilizada por autenticación
- `CORS_ORIGIN`: origen permitido para peticiones cross-origin
- `API_BASE_URL`: URL base del backend que consume el front. Si se deja vacío, usa el mismo origen.

Para generar un secreto JWT local, usá `openssl rand -base64 32` y guardá el resultado en `JWT_SECRET`.
MongoDB debe estar disponible para usar los endpoints de autenticación. Si `MONGODB_URI` no está configurado,
el servidor puede iniciar, pero esos endpoints responden `503 Service Unavailable`.

### Endpoints de autenticación

- `POST /api/auth/register` — recibe `{ "name", "email", "password" }` y registra un usuario.
- `POST /api/auth/login` — recibe `{ "email", "password" }` y devuelve un token Bearer.
- `GET /api/auth/me` — devuelve el usuario de la sesión; requiere `Authorization: Bearer <token>`.
- `POST /api/auth/logout` — invalida los tokens del usuario; requiere `Authorization: Bearer <token>`.

Las contraseñas (8-128 bytes) se almacenan con hash scrypt. El token se invalida al cerrar sesión y debe enviarse en el header
`Authorization` para acceder a las rutas protegidas de escritura de productos.

## Front de demostración

El catálogo está disponible en `http://localhost:3000` luego de ejecutar `npm start`.
El front consume `GET /api/products`, `GET /api/products?category=...` y `GET /api/products/:id`.
Para conectarlo a otro backend, configurá `API_BASE_URL` en `.env`; por ejemplo:

```env
API_BASE_URL=https://mi-api.example.com
```

## Scripts disponibles

```bash
npm start
```
Inicia la aplicación en modo producción.

```bash
npm run dev
```
Inicia la aplicación en modo desarrollo con recarga automática.

```bash
npm test
```
Ejecuta la suite de pruebas del proyecto.

## Estructura de carpetas sugerida

```text
project-root/
├─ src/
│  ├─ app.js
│  ├─ server.js
│  ├─ config/
│  │  └─ database.js
│  ├─ controllers/
│  ├─ middlewares/
│  ├─ models/
│  ├─ routes/
│  ├─ services/
│  └─ utils/
├─ .env.example
├─ .gitignore
├─ package.json
├─ README.md
└─ index.js
```

## Endpoints esperados

Una API backend típica para este tipo de proyecto suele incluir endpoints similares a estos:

- `GET /api/health` - estado del servidor
- `POST /api/auth/register` - registro de usuario
- `POST /api/auth/login` - inicio de sesión
- `GET /api/users` - listado de usuarios
- `GET /api/users/:id` - detalle de usuario
- `POST /api/users` - alta de usuario
- `PUT /api/users/:id` - actualización
- `DELETE /api/users/:id` - eliminación


## Seguridad

Se recomienda:

- Usar variables de entorno para credenciales
- No commitear archivos `.env`
- Validar todos los inputs del cliente
- Usar HTTPS en producción
- Limitar permisos de la base de datos
- Manejar errores sin exponer información sensible

## Buenas prácticas

- Separar lógica de negocio en servicios
- Mantener rutas, controladores y modelos desacoplados
- Usar middlewares para autenticación y validación
- Registrar errores con niveles apropiados
- Documentar la API con Swagger o Redoc

## Despliegue

Para desplegar el backend en entornos de producción se recomienda:

- Usar un entorno de Node.js con versión compatible
- Configurar variables de entorno del servidor
- Ejecutar la app con un proceso de gestión (PM2, Docker, Docker Compose o un servicio cloud)
- Utilizar una base de datos persistente y backups regulares
- Activar logs y métricas para seguimiento del sistema