const express = require('express');
const Consulta = require('../models/Consulta');
const ErroApi = require('../utils/ErroApi');
const { auth, permitir } = require('../middleware/auth');

const router = express.Router();

// todas as rotas de consulta precisam de token (RN07/RN08)
router.use(auth);

// POST /api/consultas (RF02, RN02) - só a secretária agenda
router.post('/', permitir('secretaria'), async (req, res, next) => {
  try {
    const consulta = await Consulta.criar(req.body);
    res.status(201).json({ mensagem: 'Consulta agendada com sucesso.', consulta });
  } catch (erro) {
    next(erro);
  }
});

// GET /api/consultas (RF03) - secretária vê todas
router.get('/', permitir('secretaria'), async (req, res, next) => {
  try {
    const consultas = await Consulta.listar();
    res.status(200).json(consultas);
  } catch (erro) {
    next(erro);
  }
});

// GET /api/consultas/medico (RF09) - agenda do médico logado
// pega o id do token pra um médico não conseguir ver a agenda de outro
router.get('/medico', permitir('medico'), async (req, res, next) => {
  try {
    const consultas = await Consulta.listarPorMedico(req.usuario.id);
    res.status(200).json(consultas);
  } catch (erro) {
    next(erro);
  }
});

// GET /api/consultas/minhas (RF10, RN09) - consultas do paciente logado
router.get('/minhas', permitir('paciente'), async (req, res, next) => {
  try {
    const consultas = await Consulta.listarPorPaciente(req.usuario.id);
    res.status(200).json(consultas);
  } catch (erro) {
    next(erro);
  }
});

// PATCH /api/consultas/:id (RF04) - a secretária só remarca e cancela (seção 3.1)
// registrar atendimento (observações e status realizada) é só do médico
router.patch('/:id', permitir('secretaria'), async (req, res, next) => {
  try {
    const { status, observacoes } = req.body || {};
    if (observacoes !== undefined) {
      throw new ErroApi(403, 'Só o médico registra as observações do atendimento.');
    }
    if (status === 'realizada') {
      throw new ErroApi(403, 'Só o médico registra o atendimento. A secretária remarca e cancela.');
    }
    const consulta = await Consulta.atualizar(req.params.id, req.body);
    res.status(200).json({ mensagem: 'Consulta atualizada com sucesso.', consulta });
  } catch (erro) {
    next(erro);
  }
});

// PATCH /api/consultas/:id/atendimento (RF09, RN09) - médico registra o atendimento
// o model confere se a consulta é mesmo desse médico
router.patch('/:id/atendimento', permitir('medico'), async (req, res, next) => {
  try {
    const consulta = await Consulta.registrarAtendimento(req.params.id, req.usuario.id, req.body);
    res.status(200).json({ mensagem: 'Atendimento registrado com sucesso.', consulta });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
