const express = require('express');
const Usuario = require('../models/Usuario');
const { auth, permitir } = require('../middleware/auth');

const router = express.Router();

// GET /api/usuarios?perfil=medico - só a secretária (usado no agendamento)
router.get('/', auth, permitir('secretaria'), async (req, res, next) => {
  try {
    const usuarios = await Usuario.listar(req.query.perfil);
    res.status(200).json(usuarios);
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
