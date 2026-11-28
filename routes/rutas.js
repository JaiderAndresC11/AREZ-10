const express = require('express');
const router = express.Router();
const datos = require('../data/rutas.json');

router.get('/', (req, res) => {
  res.json(datos);
});

module.exports = router;