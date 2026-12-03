import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// RN10: com "Lembrar de mim" a sessão fica no localStorage (sobrevive ao fechar o navegador),
// sem ele fica no sessionStorage e some quando a aba fecha.
export function salvarSessao(token, usuario, lembrar) {
  limparSessao();
  const armazenamento = lembrar ? localStorage : sessionStorage;
  armazenamento.setItem('token', token);
  armazenamento.setItem('usuario', JSON.stringify(usuario));
}

export function lerToken() {
  return localStorage.getItem('token') || sessionStorage.getItem('token');
}

export function lerUsuario() {
  const texto = localStorage.getItem('usuario') || sessionStorage.getItem('usuario');
  return texto ? JSON.parse(texto) : null;
}

export function limparSessao() {
  for (const armazenamento of [localStorage, sessionStorage]) {
    armazenamento.removeItem('token');
    armazenamento.removeItem('usuario');
  }
}

// manda o token em todas as requisições
api.interceptors.request.use((config) => {
  const token = lerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// token vencido ou inválido: limpa a sessão e volta pro login
// (o 401 do próprio login é senha errada, esse fica na tela)
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const ehLogin = erro.config?.url?.includes('/auth/login');
    if (erro.response?.status === 401 && !ehLogin) {
      limparSessao();
      window.location.href = '/login';
    }
    return Promise.reject(erro);
  }
);

// pega a mensagem de erro que o backend manda ({ erro: '...' })
export function mensagemDeErro(erro) {
  if (erro.response?.data?.erro) return erro.response.data.erro;
  if (erro.request) return 'Não foi possível conectar com o servidor.';
  return 'Erro inesperado.';
}

export default api;
