import { useEffect, useState } from 'react';
import api, { mensagemDeErro } from '../services/api';
import { formatarDataHora } from '../utils/formato';
import Cabecalho from '../components/Cabecalho';
import Status from '../components/Status';

// RF09: agenda do médico logado e registro do atendimento
export default function PainelMedico() {
  const [consultas, setConsultas] = useState([]);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [atendendo, setAtendendo] = useState(null);

  async function carregar() {
    setCarregando(true);
    try {
      const { data } = await api.get('/consultas/medico');
      setConsultas(data);
      setErro('');
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const pendentes = consultas.filter((c) => c.status === 'agendada');
  const outras = consultas.filter((c) => c.status !== 'agendada');

  return (
    <div className="painel">
      <Cabecalho titulo="Minha agenda" />

      {erro && <p className="erro">{erro}</p>}
      {carregando && <p>Carregando...</p>}

      {!carregando && (
        <>
          <h2>Próximos atendimentos</h2>
          {pendentes.length === 0 ? (
            <p>Nenhuma consulta agendada.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Data/hora</th>
                  <th>Paciente</th>
                  <th>Observações</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pendentes.map((c) => (
                  <tr key={c.id}>
                    <td>{formatarDataHora(c.data_hora)}</td>
                    <td>{c.paciente_nome}</td>
                    <td className="obs">{c.observacoes}</td>
                    <td className="acoes">
                      <button onClick={() => setAtendendo(c)}>Registrar atendimento</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <h2>Histórico</h2>
          {outras.length === 0 ? (
            <p>Nenhuma consulta realizada ou cancelada.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Data/hora</th>
                  <th>Paciente</th>
                  <th>Status</th>
                  <th>Observações</th>
                </tr>
              </thead>
              <tbody>
                {outras.map((c) => (
                  <tr key={c.id}>
                    <td>{formatarDataHora(c.data_hora)}</td>
                    <td>{c.paciente_nome}</td>
                    <td><Status valor={c.status} /></td>
                    <td className="obs">{c.observacoes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {atendendo && (
        <RegistrarAtendimento
          consulta={atendendo}
          onFechar={() => setAtendendo(null)}
          onSalvo={() => {
            setAtendendo(null);
            carregar();
          }}
        />
      )}
    </div>
  );
}

function RegistrarAtendimento({ consulta, onFechar, onSalvo }) {
  const [observacoes, setObservacoes] = useState(consulta.observacoes || '');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      await api.patch(`/consultas/${consulta.id}/atendimento`, { observacoes });
      onSalvo();
    } catch (falha) {
      setErro(mensagemDeErro(falha));
      setSalvando(false);
    }
  }

  return (
    <div className="fundo-modal" onClick={onFechar}>
      <form className="modal formulario" onSubmit={salvar} onClick={(e) => e.stopPropagation()}>
        <h2>Registrar atendimento</h2>
        <p>
          {consulta.paciente_nome}, {formatarDataHora(consulta.data_hora)}
        </p>

        <label>
          Observações do atendimento
          <textarea rows="5" value={observacoes} onChange={(e) => setObservacoes(e.target.value)} required />
        </label>
        <small>Ao salvar, a consulta fica como realizada.</small>

        {erro && <p className="erro">{erro}</p>}

        <div className="botoes">
          <button type="button" className="secundario" onClick={onFechar}>Voltar</button>
          <button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
        </div>
      </form>
    </div>
  );
}
