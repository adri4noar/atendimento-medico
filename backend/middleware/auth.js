const jwt = require('jsonwebtoken');
const ErroApi = require('../utils/ErroApi');

// RN07: exige um token JWT válido no cabeçalho "Authorization: Bearer <token>".
// Se for válido, deixa os dados do usuário logado em req.usuario ({ id, perfil, nome }).
function auth(req, res, next) {
  const cabecalho = req.headers.authorization || '';
  const [tipo, token] = cabecalho.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return next(new ErroApi(401, 'Acesso negado. Faça login para continuar.'));
  }

  try {
    const dados = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = { id: dados.id, perfil: dados.perfil, nome: dados.nome };
    return next();
  } catch (erro) {
    const mensagem =
      erro.name === 'TokenExpiredError'
        ? 'Sessão expirada. Faça login novamente.'
        : 'Token inválido. Faça login novamente.';
    return next(new ErroApi(401, mensagem));
  }
}

// RN08: libera a rota só para os perfis informados. Usar sempre depois de auth.
// Exemplo: router.post('/', auth, permitir('secretaria'), ...)
function permitir(...perfis) {
  return (req, res, next) => {
    if (!req.usuario || !perfis.includes(req.usuario.perfil)) {
      return next(new ErroApi(403, 'Você não tem permissão para acessar este recurso.'));
    }
    return next();
  };
}

module.exports = { auth, permitir };
