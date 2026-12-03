import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { salvarSessao, mensagemDeErro } from '../services/api';

// cada perfil vai pra sua tela depois do login
export const PAINEL_DO_PERFIL = {
  secretaria: '/secretaria',
  medico: '/medico',
  paciente: '/paciente',
};

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [lembrar, setLembrar] = useState(false);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [mostrarAjuda, setMostrarAjuda] = useState(false);

  async function entrar(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      const { data } = await api.post('/auth/login', { email, senha, lembrar });
      salvarSessao(data.token, data.usuario, lembrar);
      navigate(PAINEL_DO_PERFIL[data.usuario.perfil], { replace: true });
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="pagina-login">
      <form className="cartao-login" onSubmit={entrar}>
        <div className="avatar" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="currentColor">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 4-6 8-6s8 2 8 6z" />
          </svg>
        </div>
        <h1>Atendimento Médico</h1>

        <label>
          E-mail
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </label>

        <label>
          Senha
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        <div className="linha-opcoes">
          <label className="lembrar">
            <input
              type="checkbox"
              checked={lembrar}
              onChange={(e) => setLembrar(e.target.checked)}
            />
            Lembrar de mim
          </label>
          <button type="button" className="link" onClick={() => setMostrarAjuda(!mostrarAjuda)}>
            Esqueci minha senha
          </button>
        </div>

        {mostrarAjuda && (
          <p className="aviso">Procure a secretária da clínica para cadastrar uma nova senha.</p>
        )}

        {erro && <p className="erro">{erro}</p>}

        <button type="submit" disabled={carregando}>
          {carregando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
