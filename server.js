require('dotenv').config();
const express = require('express');
const path = require('path');
const contenido = require('./data/contenido.json');

const materialesRouter = require('./routes/materiales');
const contenidoRouter = require('./routes/contenido');
const rutasRouter = require('./routes/rutas');
const aliadosRouter = require('./routes/aliados');
const serviciosRouter = require('./routes/servicios');
const actividadesRouter = require('./routes/actividades');
const contactoRouter = require('./routes/contacto');

const app = express();
const PORT = process.env.PORT || 4000;

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; form-action 'self'",
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), geolocation=(), microphone=(), payment=(), usb=()'
  });
  next();
});

// Archivos estáticos (HTML, CSS, JS del cliente, imágenes)
app.use(express.static(path.join(__dirname, 'public')));

// API con los datos del sitio
app.use('/api/materiales', materialesRouter);
app.use('/api/contenido', contenidoRouter);
app.use('/api/rutas', rutasRouter);
app.use('/api/aliados', aliadosRouter);
app.use('/api/servicios', serviciosRouter);
app.use('/api/actividades', actividadesRouter);
app.use('/api/contacto', contactoRouter);

// Configuración de WhatsApp para que el frontend arme el link wa.me
app.get('/api/whatsapp-config', (req, res) => {
  const numeroConfigurado = process.env.WHATSAPP_NUMERO;
  const numero = numeroConfigurado
    ? numeroConfigurado.replace(/\D/g, '')
    : `57${contenido.telefono.replace(/\D/g, '')}`;

  res.json({
    numero,
    mensaje: process.env.WHATSAPP_MENSAJE || 'Hola, tengo una consulta'
  });
});

app.use((error, req, res, next) => {
  console.error('Error procesando la solicitud:', error);
  if (res.headersSent) return next(error);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`Zona 10 corriendo en http://localhost:${PORT}`);
});