const Publicacion = require('../models/Publicacion');
const Usuario = require('../models/Usuario');

// Listar publicaciones de la comunidad
const obtenerPublicaciones = async (req, res) => {
    try {
        const publicaciones = await Publicacion.find()
            .sort({ createdAt: -1 })
            .limit(40);
        res.json(publicaciones);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
};

// Crear una publicación nueva (en Pregunta no exige descripción adicional)
const crearPublicacion = async (req, res) => {
    try {
        const { titulo, contenido, categoria, nivelAlerta, imagen } = req.body;
        const catFinal = categoria || 'Consejo';
        const tituloLimpio = String(titulo || '').trim();
        const contenidoLimpio = String(contenido || '').trim();

        if (!tituloLimpio) {
            return res.status(400).json({
                mensaje: catFinal === 'Pregunta' ? 'Escribe tu pregunta' : 'Escribe título y mensaje'
            });
        }

        if (catFinal !== 'Pregunta' && !contenidoLimpio) {
            return res.status(400).json({ mensaje: 'Escribe título y mensaje' });
        }

        const autor = await Usuario.findById(req.usuario.id).select('nombre tipo');
        const alertasValidas = ['Leve', 'Cuidado', 'Urgente'];
        const nivelAlertaLimpio = (categoria === 'Clima y Plagas' && alertasValidas.includes(nivelAlerta)) ? nivelAlerta : '';
        const imagenLimpia = (typeof imagen === 'string' && imagen.startsWith('data:image/') && imagen.length < 3000000) ? imagen : '';
        const nueva = new Publicacion({
            autorId: req.usuario.id,
            autorNombre: autor?.nombre || 'Usuario',
            autorTipo: autor?.tipo || 'agricultor',
            categoria: catFinal,
            titulo: tituloLimpio,
            contenido: catFinal === 'Pregunta' ? '' : contenidoLimpio
        });

        await nueva.save();
        res.status(201).json(nueva);
    } catch (error) {
        res.status(400).json({ mensaje: error.message });
    }
};

// Editar publicación propia
const editarPublicacion = async (req, res) => {
    try {
        const { titulo, contenido, categoria, nivelAlerta, imagen } = req.body;
        const categoriasValidas = ['Consejo', 'Clima y Plagas', 'Pregunta', 'Huerta casera', 'Trueque / Clasificados'];
        const pub = await Publicacion.findById(req.params.id);
        if (!pub) {
            return res.status(404).json({ mensaje: 'Publicación no encontrada' });
        }

        if (pub.autorId.toString() !== req.usuario.id) {
            return res.status(403).json({ mensaje: 'No autorizado' });
        }

        const catFinal = (categoria && categoriasValidas.includes(categoria)) ? categoria : pub.categoria;
        const tituloLimpio = String(titulo || '').trim();
        const contenidoLimpio = String(contenido || '').trim();

        if (!tituloLimpio) {
            return res.status(400).json({
                mensaje: catFinal === 'Pregunta' ? 'Escribe tu pregunta' : 'Escribe título y mensaje'
            });
        }

        if (catFinal !== 'Pregunta' && !contenidoLimpio) {
            return res.status(400).json({ mensaje: 'Escribe título y mensaje' });
        }

        pub.categoria = catFinal;
        pub.titulo = tituloLimpio;
        pub.contenido = catFinal === 'Pregunta' ? '' : contenidoLimpio;

        await pub.save();
        res.json(pub);
    } catch (error) {
        res.status(400).json({ mensaje: error.message });
    }
};

// Dar o quitar "Me sirvió"
const toggleLike = async (req, res) => {
    try {
        const pub = await Publicacion.findById(req.params.id);
        if (!pub) {
            return res.status(404).json({ mensaje: 'Publicación no encontrada' });
        }

        const permitidas = ['me_gusta', 'me_encanta', 'no_me_gusta', 'no_entiendo'];
        const tipoSolicitado = req.body && permitidas.includes(req.body.tipo) ? req.body.tipo : null;
        if (!Array.isArray(pub.reacciones)) pub.reacciones = [];

        const idx = pub.reacciones.findIndex((r) => String(r.usuarioId) === String(req.usuario.id));
        const yaDioLike = pub.likes.some((id) => id.toString() === req.usuario.id);

        if (tipoSolicitado) {
            if (idx >= 0 && pub.reacciones[idx].tipo === tipoSolicitado) {
                pub.reacciones.splice(idx, 1);
                pub.likes = pub.likes.filter((id) => id.toString() !== req.usuario.id);
            } else {
                if (idx >= 0) {
                    pub.reacciones[idx].tipo = tipoSolicitado;
                } else {
                    pub.reacciones.push({ usuarioId: req.usuario.id, tipo: tipoSolicitado });
                }
                if (tipoSolicitado === 'me_gusta' || tipoSolicitado === 'me_encanta') {
                    if (!yaDioLike) pub.likes.push(req.usuario.id);
                } else {
                    pub.likes = pub.likes.filter((id) => id.toString() !== req.usuario.id);
                }
            }
        } else {
            if (idx >= 0 || yaDioLike) {
                if (idx >= 0) pub.reacciones.splice(idx, 1);
                pub.likes = pub.likes.filter((id) => id.toString() !== req.usuario.id);
            } else {
                pub.reacciones.push({ usuarioId: req.usuario.id, tipo: 'me_gusta' });
                pub.likes.push(req.usuario.id);
            }
        }

        await pub.save();
        res.json(pub);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
};

// Agregar un comentario o respuesta
const agregarComentario = async (req, res) => {
    try {
        const { texto } = req.body;
        if (!texto || !texto.trim()) {
            return res.status(400).json({ mensaje: 'Escribe un comentario' });
        }

        const pub = await Publicacion.findById(req.params.id);
        if (!pub) {
            return res.status(404).json({ mensaje: 'Publicación no encontrada' });
        }

        const autor = await Usuario.findById(req.usuario.id).select('nombre');
        pub.comentarios.push({
            autorId: req.usuario.id,
            autorNombre: autor?.nombre || 'Usuario',
            texto: texto.trim()
        });

        await pub.save();
        res.json(pub);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
};

// Eliminar publicación propia
const eliminarPublicacion = async (req, res) => {
    try {
        const pub = await Publicacion.findById(req.params.id);
        if (!pub) {
            return res.status(404).json({ mensaje: 'Publicación no encontrada' });
        }

        if (pub.autorId.toString() !== req.usuario.id) {
            return res.status(403).json({ mensaje: 'No autorizado' });
        }

        await pub.deleteOne();
        res.json({ mensaje: 'Publicación eliminada' });
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
};

module.exports = {
    obtenerPublicaciones,
    crearPublicacion,
    editarPublicacion,
    toggleLike,
    agregarComentario,
    eliminarPublicacion
};
