const mongoose = require('mongoose');

const PublicacionSchema = new mongoose.Schema({
    autorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    autorNombre: {
        type: String,
        required: true
    },
    autorTipo: {
        type: String,
        default: 'agricultor'
    },
    categoria: {
        type: String,
        enum: ['Consejo', 'Clima y Plagas', 'Pregunta', 'Huerta casera', 'Trueque / Clasificados'],
        default: 'Consejo'
    },
    titulo: {
        type: String,
        required: [true, 'El título o pregunta es obligatorio'],
        trim: true
    },
    contenido: {
        type: String,
        trim: true,
        default: ''
    },
    nivelAlerta: { type: String, enum: ['', 'Leve', 'Cuidado', 'Urgente'], default: '' },
    imagen: { type: String, default: '' },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario'
    }],
    reacciones: [{
        usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
        tipo: {
            type: String,
            enum: ['me_gusta', 'me_encanta', 'no_me_gusta', 'no_entiendo'],
            default: 'me_gusta'
        }
    }],
    comentarios: [{
        autorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
        autorNombre: String,
        texto: String,
        fecha: { type: Date, default: Date.now }
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Publicacion', PublicacionSchema);

