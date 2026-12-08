const express = require('express');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { auth, permitir } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login  (RN05 + RN06)
// Corpo: { email, senha }. Resposta: { token, usuario: { id, nome, email, perfil } }.
router.post('/login', async (req, res, next) => {
  try {
    const usuario = await Usuario.autenticar(req.body);

    const token = jwt.sign(
      { id: usuario.id, perfil: usuario.perfil },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      mensagem: 'Login realizado com sucesso.',
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
      },
    });
  } catch (erro) {
    next(erro);
  }
});

// POST /api/auth/register  (RF01 + RN01)
// Só a secretária cadastra usuários (RN07 + RN08).
router.post('/register', auth, permitir('secretaria'), async (req, res, next) => {
  try {
    const usuario = await Usuario.criar(req.body);
    res.status(201).json({ mensagem: 'Usuário cadastrado com sucesso.', usuario });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
