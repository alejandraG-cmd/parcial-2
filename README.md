# API REST Node.js: Arquitectura Desacoplada, MySQL, JSON y JWT (30s)

API REST con arquitectura desacoplada en Node.js y Express. Gestiona autenticación, usuarios, roles y estados en **MySQL**, protege las rutas mediante **JWT con vigencia de 30 segundos**, y administra el catálogo de productos en una base de datos en formato **JSON**.

## Requisitos
- Node.js 20 o superior
- MySQL o MariaDB encendido (por ejemplo, XAMPP)
- Postman

## Instalación y ejecución

1. Inicia MySQL (por ejemplo, desde XAMPP).
2. Abre la carpeta del proyecto en tu editor/terminal e instala las dependencias:
   ```bash
   npm install
   ```
3. Crea el archivo `.env` a partir de `.env.example`:
   ```bash
   copy .env.example .env
   ```
4. Verifica las variables en `.env`:
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=api_node
   JSON_DB_PATH=./database/products.json
   JWT_SECRET=cambia_esta_clave_por_una_larga_y_secreta
   JWT_EXPIRES_SECONDS=30
   ADMIN_EMAIL=admin@demo.com
   ADMIN_PASSWORD=Admin123*
   ```
5. Inicializa la base de datos MySQL (tablas `roles`, `status`, `users` y administrador de prueba) y el archivo JSON de productos:
   ```bash
   npm run db:init
   ```
6. Inicia la API:
   ```bash
   npm start
   ```
   (Para desarrollo con recarga automática: `npm run dev`).

Usuario administrador de prueba: `admin@demo.com` / `Admin123*`.

## Estructura del proyecto
```text
src/
  config/        Conexión a MySQL, gestor de base de datos JSON y variables de entorno
  controllers/   Lógica de autenticación, usuarios y productos
  middlewares/   Verificación de JWT (30s) y autorización por roles
  models/        Acceso a datos (MySQL para usuarios/roles/status, JSON para productos)
  routes/        Definición de rutas desacopladas
  app.js         Configuración de Express y manejo de errores HTTP
  server.js      Punto de entrada y verificación inicial de bases de datos
database/
  schema.sql     Esquema y datos iniciales de MySQL
  init.js        Script de inicialización (MySQL + JSON)
  products.json  Base de datos en formato JSON para productos
postman/
  coleccion.json Colección lista para importar y probar en Postman
```

## Bases de datos
- **MySQL:** tablas `users`, `roles` (`admin`, `user`) y `status` (`active`, `inactive`).
- **JSON (`database/products.json`):** colección de `products` con operaciones CRUD persistidas en disco.

## Endpoints
| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/register` | Público |
| POST | `/api/auth/login` | Público (devuelve JWT válido por `30s`) |
| GET | `/api/auth/profile` | Protegido (JWT) |
| GET | `/api/products`, `/api/products/:id` | Protegido (JWT) |
| GET | `/api/products?name=texto` | Protegido (JWT) |
| POST, PUT, DELETE | `/api/products`, `/api/products/:id` | Protegido (JWT + rol `admin`) |
| GET | `/api/users`, `/api/users/roles`, `/api/users/status` | Protegido (JWT + rol `admin`) |
| GET, PUT | `/api/users/:id` | Protegido (JWT + rol `admin`) |

## Pruebas en Postman
1. Importa `postman/coleccion.json` en Postman.
2. Ejecuta **1. Login admin**: obtiene el JWT (vigencia de 30 segundos) y lo guarda automáticamente en la variable `token`.
3. Antes de que pasen 30 segundos, ejecuta las peticiones de **Productos** (`8. Crear producto`, `9. Listar productos`, `10. Ver producto`, `11. Actualizar producto`, `12. Eliminar producto`).
4. Para verificar la expiración del token: ejecuta **1. Login admin**, espera más de **30 segundos** y vuelve a ejecutar **9. Listar productos**. La API responderá `401 Unauthorized` con `{"message": "Token expirado"}`.
5. También puedes probar **3. Sin token (401)** y **Extra: Token inválido (401)** para comprobar el rechazo cuando falta el token o es inválido.
