# API REST de Productos

## Presentación del proyecto

Para este trabajo elegí desarrollar una API para administrar productos. Me pareció una entidad práctica porque permite aplicar un CRUD completo y trabajar con datos que normalmente tendría un sistema de catálogo: nombre, descripción, precio, categoría, stock, imagen y estado.

La idea principal es que una persona pueda registrarse o iniciar sesión y, una vez autenticada, entrar a un panel privado desde el cual puede administrar los productos. Además del panel web, preparé una colección de Bruno para probar cada endpoint de la API de forma independiente.

El proyecto está desarrollado con Node.js, Express y MongoDB. La conexión y la persistencia de datos se realizan con Mongoose.

## Tecnologías utilizadas

- **Node.js:** entorno utilizado para ejecutar JavaScript en el servidor.
- **Express:** framework utilizado para crear el servidor y definir las rutas de la API.
- **MongoDB:** base de datos NoSQL donde se guardan los usuarios y productos.
- **Mongoose:** herramienta utilizada para crear los modelos y comunicarse con MongoDB.
- **JWT:** utilizado para generar y verificar los tokens de autenticación.
- **bcryptjs:** utilizado para guardar las contraseñas encriptadas, en lugar de almacenarlas en texto plano.
- **express-validator:** utilizado para controlar que los datos recibidos sean válidos.
- **Bruno:** utilizado para probar las peticiones de la API.
- **HTML, CSS y JavaScript:** utilizados para crear el panel web opcional.

## Decisiones tomadas durante el desarrollo

La consigna permitía elegir la entidad, por eso elegí productos. Separé el proyecto en distintas carpetas para que cada parte tenga una responsabilidad concreta. Los modelos representan la estructura de los datos, los controladores contienen la lógica, las rutas reciben las peticiones y el middleware se ocupa de la autenticación, las validaciones y los errores.

Elegí trabajar con MongoDB porque es la base de datos solicitada y porque permite guardar documentos de productos de una manera flexible. Mongoose me ayuda a definir reglas para esos documentos. Por ejemplo, el nombre y la descripción son obligatorios, el precio no puede ser negativo y el stock debe ser un número entero mayor o igual que cero.

Para la autenticación elegí JWT. Cuando el usuario inicia sesión correctamente, la API devuelve un token. Ese token se envía después en el header `Authorization` utilizando el formato `Bearer token`. El middleware verifica el token antes de permitir crear, actualizar o eliminar productos.

Las contraseñas no se guardan directamente en MongoDB. Antes de crear el usuario, `bcryptjs` genera un hash. Cuando se realiza el login, se compara la contraseña ingresada con ese hash. De esta manera, la contraseña original no queda guardada en la base de datos.

## Diferencias con el ejemplo del profesor

Tomé como referencia la organización que vimos en clase, pero no copié exactamente cada decisión porque el repositorio del curso utiliza diferentes estilos según la clase. En algunos ejemplos el profesor trabaja con `import/export`, Express 5, `zod` y un archivo de entrada llamado `src/index.js`.

En este trabajo utilicé `require`, Express 4, `express-validator` y un archivo de entrada llamado `src/app.js`. La diferencia está en la forma de organizar y escribir el código, no en el objetivo del proyecto. En los dos casos se trabaja con una API REST separada en rutas, controladores, modelos y middleware.

Elegí `express-validator` porque me resultó más directo para validar los datos dentro de las rutas. Por ejemplo, las validaciones del producto controlan el nombre, la descripción, el precio, la categoría y el stock antes de que la información llegue al controlador.

También agregué un panel web dentro de la carpeta `public`. La consigna aclara que el frontend es opcional, así que la API funciona aunque se utilice solamente con Bruno. El panel no reemplaza a la API: consume las mismas rutas que se prueban desde Bruno y sirve para mostrar el funcionamiento de una manera más visual.

## Instalación

Se necesita tener instalado Node.js, MongoDB o MongoDB Compass y Bruno.

Primero instalar las dependencias desde la carpeta del proyecto:

```bash
npm install
```

Después crear una copia del archivo `.env.example` y llamarla `.env`.

En Windows, el archivo debe llamarse exactamente `.env` y no `.env.txt`.

El archivo `.env` debe contener una configuración similar a esta:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/api_productos
JWT_SECRET=una_clave_secreta_segura
JWT_EXPIRES_IN=2h
NODE_ENV=development
```

`MONGODB_URI` indica dónde está MongoDB y `JWT_SECRET` es la clave que utiliza la aplicación para firmar los tokens. El archivo `.env` no se debe subir a GitHub porque puede contener información privada. Por eso el repositorio incluye `.env.example`, que solamente muestra los nombres de las variables necesarias.

## Ejecutar el proyecto

Para iniciar el servidor en modo desarrollo:

```bash
npm run dev
```

Si todo funciona correctamente, la consola debe mostrar:

```text
Servidor ejecutándose en http://localhost:3000
MongoDB conectado correctamente
```

La respuesta básica de la API se puede comprobar desde el navegador:

```text
http://localhost:3000
```

## Datos de prueba

El proyecto incluye un script para crear un usuario administrador y algunos productos de ejemplo:

```bash
npm run seed
```

El usuario creado por el script es:

```text
Email: admin@ejemplo.com
Contraseña: Admin123
```

El script borra los usuarios y productos de la base `api_productos` antes de crear los datos de prueba nuevamente. Lo utilicé para poder comenzar las pruebas con una base conocida.

## Panel web

El panel web es una parte opcional del trabajo. Se encuentra en la carpeta `public` y está compuesto por:

```text
public/
├── index.html
├── styles.css
└── app.js
```

Para abrirlo, primero hay que iniciar la API con `npm run dev` y después ingresar a:

```text
http://localhost:3000/panel/
```

No se debe abrir con Live Server en el puerto `5500`, porque Live Server solamente sirve archivos estáticos y no ejecuta las rutas de Express. El panel debe abrirse desde el puerto `3000`, que es el servidor de Node.

La primera pantalla permite iniciar sesión o registrarse. Si las credenciales son incorrectas, la persona no puede ingresar al panel. Luego de autenticarse, puede ver, agregar, actualizar y eliminar productos. Al agregar o actualizar un producto, el panel vuelve a cargar la lista y destaca el producto que se modificó.

## Endpoints de autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/registro` | Registra un usuario nuevo |
| POST | `/api/auth/login` | Verifica las credenciales y devuelve un JWT |
| GET | `/api/auth/perfil` | Devuelve los datos del usuario autenticado |

Ejemplo para registrar un usuario:

```json
{
  "nombre": "Malena",
  "email": "malena@ejemplo.com",
  "password": "123456"
}
```

Ejemplo para iniciar sesión:

```json
{
  "email": "admin@ejemplo.com",
  "password": "Admin123"
}
```

## Endpoints de productos

| Método | Ruta | Protección | Descripción |
|---|---|---|---|
| GET | `/api/productos` | Pública | Lista todos los productos |
| GET | `/api/productos/:id` | Pública | Obtiene un producto por su ID |
| POST | `/api/productos` | JWT | Crea un producto |
| PUT | `/api/productos/:id` | JWT | Actualiza un producto |
| PATCH | `/api/productos/:id` | JWT | Actualiza parcialmente un producto |
| DELETE | `/api/productos/:id` | JWT | Elimina un producto |

Las rutas protegidas necesitan recibir el token en el header:

```text
Authorization: Bearer TU_TOKEN
```

Ejemplo de producto:

```json
{
  "nombre": "Teclado mecánico",
  "descripcion": "Teclado retroiluminado para gaming",
  "precio": 45000,
  "categoria": "Periféricos",
  "stock": 15,
  "imagen": "https://ejemplo.com/teclado.jpg",
  "activo": true
}
```

## Pruebas con Bruno

Para probar la API desde Bruno:

1. Abrir Bruno.
2. Seleccionar **Open Collection**.
3. Elegir la carpeta `bruno/ProductosAPI`.
4. Seleccionar el entorno `local`.
5. Ejecutar `auth/Login` o `auth/Registro`.
6. Copiar el token recibido en la variable `token` del entorno.
7. Probar las peticiones de productos.

La colección incluye requests para:

```text
auth/
├── Registro
├── Login
└── Perfil

products/
├── Listar productos
├── Crear producto
├── Obtener producto
├── Actualizar producto
└── Eliminar producto
```

Para obtener, actualizar o eliminar un producto, se utiliza el `_id` que devuelve la respuesta de `Crear producto` o `Listar productos`. Ese valor se coloca en la variable `productId` del entorno de Bruno.

## Estructura del proyecto

```text
api-productos/
├── bruno/
│   └── ProductosAPI/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── scripts/
│   └── seed.js
├── src/
│   ├── app.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── productController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── error.js
│   │   └── validate.js
│   ├── models/
│   │   ├── Product.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── productRoutes.js
│   └── utils/
│       └── jwt.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Qué se cumple con este proyecto

Con este desarrollo se cumple el CRUD completo de productos, la conexión con MongoDB mediante Mongoose, el registro y login de usuarios, la protección de rutas con JWT, la validación de datos, el manejo de errores, el uso de variables de entorno y la organización del código en carpetas. Bruno permite demostrar la API sin depender del frontend, mientras que el panel web funciona como una mejora opcional para mostrar el resultado de una manera más visual.
