const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ ok: false, mensaje: 'El email ya está registrado' });
  if (err.name === 'CastError') return res.status(400).json({ ok: false, mensaje: 'ID inválido' });
  if (err.name === 'ValidationError') {
    return res.status(400).json({ ok: false, mensaje: 'Error de validación', errores: Object.values(err.errors).map(e => e.message) });
  }
  res.status(err.status || 500).json({ ok: false, mensaje: err.message || 'Error interno del servidor' });
};

module.exports = errorHandler;
