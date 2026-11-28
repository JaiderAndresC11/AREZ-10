const express = require('express');
const nodemailer = require('nodemailer');
const contenido = require('../data/contenido.json');

const router = express.Router();

function leerCampo(valor, maximo, requerido = false) {
  if (valor === undefined || valor === null) {
    return requerido ? null : '';
  }
  if (typeof valor !== 'string') return null;

  const texto = valor.trim();
  if (texto.length > maximo || (requerido && !texto)) return null;
  return texto;
}

router.post('/', express.json({ limit: '10kb' }), async (req, res) => {
  const nombre = leerCampo(req.body?.nombre, 120, true);
  const organizacion = leerCampo(req.body?.organizacion, 160);
  const telefono = leerCampo(req.body?.telefono, 30, true);
  const correo = leerCampo(req.body?.correo, 254, true);
  const perfil = leerCampo(req.body?.perfil, 80, true);
  const tipoSolicitud = leerCampo(req.body?.tipoSolicitud, 100, true);
  const barrio = leerCampo(req.body?.barrio, 120);
  const mensaje = leerCampo(req.body?.mensaje, 5000, true);

  if (
    [nombre, organizacion, telefono, correo, perfil, tipoSolicitud, barrio, mensaje].includes(null) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ||
    !['on', true].includes(req.body?.autorizacion)
  ) {
    return res.status(400).json({ error: 'Revisa los datos del formulario y autoriza el tratamiento de datos.' });
  }

  const puerto = Number(process.env.SMTP_PORT || 587);
  const host = process.env.SMTP_HOST;
  const usuario = process.env.SMTP_USER;
  const contrasena = process.env.SMTP_PASS;

  if (!host || !Number.isInteger(puerto) || puerto < 1 || puerto > 65535 || !usuario || !contrasena) {
    return res.status(503).json({ error: 'El envío de correo aún no está configurado. Contáctanos por WhatsApp.' });
  }

  const transporter = nodemailer.createTransport({
    host,
    port: puerto,
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: usuario, pass: contrasena }
  });

  const cuerpo = [
    `Nombre: ${nombre}`,
    `Organización: ${organizacion || 'No indicada'}`,
    `Teléfono: ${telefono}`,
    `Correo: ${correo}`,
    `Perfil: ${perfil}`,
    `Tipo de solicitud: ${tipoSolicitud}`,
    `Barrio o localidad: ${barrio || 'No indicado'}`,
    '',
    'Mensaje:',
    mensaje
  ].join('\n');

  try {
    await transporter.sendMail({
      from: usuario,
      to: contenido.correo,
      replyTo: correo,
      subject: 'Nuevo mensaje desde el sitio web de Zona 10',
      text: cuerpo
    });

    return res.json({ mensaje: 'Tu mensaje fue enviado directamente al correo de Zona 10.' });
  } catch (error) {
    console.error('No se pudo enviar el correo de contacto:', error.code || error.name || 'Error desconocido');
    return res.status(502).json({ error: 'No se pudo enviar el mensaje. Inténtalo más tarde o contáctanos por WhatsApp.' });
  }
});

module.exports = router;
