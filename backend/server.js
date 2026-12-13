require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const conectarDB = require('./src/config/database');

const authRoutes = require('./src/routes/authRoutes');
const cultivoRoutes = require('./src/routes/cultivoRoutes');
const ofertaRoutes = require('./src/routes/ofertaRoutes');
const comunidadRoutes = require('./src/routes/comunidadRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, '../frontend')));

// Conectar a la base de datos
conectarDB();

// Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/cultivos', cultivoRoutes);
app.use('/api/ofertas', ofertaRoutes);
app.use('/api/comunidad', comunidadRoutes);

app.get('/api', (req, res) => {
    res.json({ mensaje: '🚀 AgroXpress API funcionando' });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error('❌ Error:', err.message);
    res.status(err.status || 500).json({
        mensaje: err.message || 'Error interno del servidor'
    });
});

app.listen(PORT, () => {
    console.log(`✅ Servidor en http://localhost:${PORT}`);
});
