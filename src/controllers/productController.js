const Product = require('../models/Product');

const listar = async (req, res) => {
  const { categoria, activo, buscar } = req.query;
  const filtro = {};
  if (categoria) filtro.categoria = new RegExp(categoria, 'i');
  if (activo !== undefined) filtro.activo = activo === 'true';
  if (buscar) filtro.$text = { $search: buscar };
  const productos = await Product.find(filtro).populate('creadoPor', 'nombre email').sort({ createdAt: -1 });
  res.json({ ok: true, total: productos.length, productos });
};

const obtener = async (req, res) => {
  const producto = await Product.findById(req.params.id).populate('creadoPor', 'nombre email');
  if (!producto) return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado' });
  res.json({ ok: true, producto });
};

const crear = async (req, res) => {
  const producto = await Product.create({ ...req.body, creadoPor: req.usuario._id });
  res.status(201).json({ ok: true, mensaje: 'Producto creado', producto });
};

const actualizar = async (req, res) => {
  const producto = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('creadoPor', 'nombre email');
  if (!producto) return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado' });
  res.json({ ok: true, mensaje: 'Producto actualizado', producto });
};

const eliminar = async (req, res) => {
  const producto = await Product.findByIdAndDelete(req.params.id);
  if (!producto) return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado' });
  res.json({ ok: true, mensaje: 'Producto eliminado' });
};

module.exports = { listar, obtener, crear, actualizar, eliminar };
