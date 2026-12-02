const jwt = require('jsonwebtoken');
const User = require('../models/User');

const proteger = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, mensaje: 'Se requiere un token Bearer' });
  }
  try {
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = await User.findById(decoded.id).select('-password');
    if (!req.usuario) return res.status(401).json({ ok: false, mensaje: 'Usuario no encontrado' });
    next();
  } catch (error) {
    return res.status(401).json({ ok: false, mensaje: 'Token inválido o vencido' });
  }
};

const soloAdmin = (req, res, next) => {
  if (req.usuario?.rol !== 'admin') {
    return res.status(403).json({ ok: false, mensaje: 'Se requiere rol administrador' });
  }
  next();
};

module.exports = { proteger, soloAdmin };
