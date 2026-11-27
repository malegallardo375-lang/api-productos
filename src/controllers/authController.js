const User = require('../models/User');
const generarToken = require('../utils/jwt');

const registrar = async (req, res) => {
  const { nombre, email, password } = req.body;
  const usuario = await User.create({ nombre, email, password, rol: 'usuario' });
  res.status(201).json({ ok: true, mensaje: 'Usuario registrado', usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }, token: generarToken(usuario) });
};

const login = async (req, res) => {
  const { email, password } = req.body;
  const usuario = await User.findOne({ email }).select('+password');
  if (!usuario || !(await usuario.compararPassword(password))) return res.status(401).json({ ok: false, mensaje: 'Email o contraseña incorrectos' });
  res.json({ ok: true, mensaje: 'Login exitoso', usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }, token: generarToken(usuario) });
};

const perfil = async (req, res) => res.json({ ok: true, usuario: req.usuario });
module.exports = { registrar, login, perfil };
