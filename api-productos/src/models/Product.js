const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    descripcion: { type: String, required: true, trim: true, maxlength: 500 },
    precio: { type: Number, required: true, min: 0 },
    categoria: { type: String, required: true, trim: true, maxlength: 60 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    imagen: { type: String, trim: true, default: '' },
    activo: { type: Boolean, default: true },
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

productSchema.index({ nombre: 'text', descripcion: 'text', categoria: 'text' });

module.exports = mongoose.model('Product', productSchema);
