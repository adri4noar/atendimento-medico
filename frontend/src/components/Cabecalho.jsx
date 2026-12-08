import { useNavigate } from 'react-router-dom';
import { FaSignOutAlt } from 'react-icons/fa';
import { lerUsuario, limparSessao } from '../services/api';

// topo dos painéis, com o nome de quem está logado e o botão de sair (RF11)
export default function Cabecalho({ titulo }) {
  const navigate = useNavigate();
  const usuario = lerUsuario();

  function sair() {
    limparSessao();
    navigate('/login', { replace: true });
  }

  return (
    <header className="cabecalho">
      <h1>{titulo}</h1>
      <div>
        <span>Olá, {usuario?.nome}</span>
        <button onClick={sair}>
          <FaSignOutAlt /> Sair
        </button>
      </div>
    </header>
  );
}
