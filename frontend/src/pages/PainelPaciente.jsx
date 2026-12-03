import { useEffect, useState } from 'react';
import api, { mensagemDeErro } from '../services/api';
import { formatarDataHora } from '../utils/formato';
import Cabecalho from '../components/Cabecalho';
import Status from '../components/Status';

// RF10 + RN09: o paciente só vê as próprias consultas (o backend filtra pelo token)
export default function PainelPaciente() {
  const [consultas, setConsultas] = useState([]);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    api
      .get('/consultas/minhas')
      .then(({ data }) => setConsultas(data))
      .catch((falha) => setErro(mensagemDeErro(falha)))
      .finally(() => setCarregando(false));
  }, []);

  return (
    <div className="painel">
      <Cabecalho titulo="Minhas consultas" />

      {erro && <p className="erro">{erro}</p>}
      {carregando && <p>Carregando...</p>}
      {!carregando && !erro && consultas.length === 0 && <p>Você ainda não tem consultas.</p>}

      {consultas.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Data/hora</th>
              <th>Médico</th>
              <th>Especialidade</th>
              <th>Status</th>
              <th>Observações</th>
            </tr>
          </thead>
          <tbody>
            {consultas.map((c) => (
              <tr key={c.id}>
                <td>{formatarDataHora(c.data_hora)}</td>
                <td>{c.medico_nome}</td>
                <td>{c.medico_especialidade}</td>
                <td><Status valor={c.status} /></td>
                <td className="obs">{c.observacoes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <p className="aviso">Para marcar, remarcar ou cancelar, fale com a secretária da clínica.</p>
    </div>
  );
}
