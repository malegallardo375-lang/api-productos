const jwt = require('jsonwebtoken');

const generarToken = (usuario) => jwt.sign(
  { id: usuario._id, email: usuario.email, rol: usuario.rol },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
);

module.exports = generarToken;
