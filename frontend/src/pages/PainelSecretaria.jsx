import { useState } from 'react';
import Cabecalho from '../components/Cabecalho';
import ListaConsultas from './secretaria/ListaConsultas';
import AgendarConsulta from './secretaria/AgendarConsulta';
import CadastrarUsuario from './secretaria/CadastrarUsuario';

// painel da secretária: consultas, agendamento e cadastro
export default function PainelSecretaria() {
  const [aba, setAba] = useState('consultas');

  return (
    <div className="painel">
      <Cabecalho titulo="Painel da secretária" />

      <nav className="abas">
        <button className={aba === 'consultas' ? 'ativa' : ''} onClick={() => setAba('consultas')}>
          Consultas
        </button>
        <button className={aba === 'agendar' ? 'ativa' : ''} onClick={() => setAba('agendar')}>
          Agendar consulta
        </button>
        <button className={aba === 'usuarios' ? 'ativa' : ''} onClick={() => setAba('usuarios')}>
          Cadastrar usuário
        </button>
      </nav>

      {aba === 'consultas' && <ListaConsultas />}
      {aba === 'agendar' && <AgendarConsulta />}
      {aba === 'usuarios' && <CadastrarUsuario />}
    </div>
  );
}
