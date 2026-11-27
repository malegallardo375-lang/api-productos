require('dotenv').config();
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
(async () => {
  await connectDB();
  await User.deleteMany({}); await Product.deleteMany({});
  const admin = await User.create({ nombre: 'Administrador', email: 'admin@ejemplo.com', password: 'Admin123', rol: 'admin' });
  await Product.insertMany([
    { nombre: 'Notebook Pro', descripcion: 'Notebook para trabajo y estudio', precio: 850000, categoria: 'Tecnología', stock: 10, creadoPor: admin._id },
    { nombre: 'Auriculares inalámbricos', descripcion: 'Auriculares Bluetooth con cancelación de ruido', precio: 75000, categoria: 'Audio', stock: 25, creadoPor: admin._id }
  ]);
  console.log('Datos de prueba cargados. Admin: admin@ejemplo.com / Admin123');
  process.exit(0);
})();
