import { useEffect, useState } from 'react';
import api, { mensagemDeErro } from '../../services/api';
import { formatarDataHora, paraInputDataHora } from '../../utils/formato';
import Status from '../../components/Status';

// RF03 + RF04: todas as consultas, com filtro; a secretária remarca e cancela
export default function ListaConsultas() {
  const [consultas, setConsultas] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [editando, setEditando] = useState(null);

  async function carregar() {
    setCarregando(true);
    try {
      const { data } = await api.get('/consultas');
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

  async function mudarStatus(consulta, status) {
    if (status === 'cancelada' && !confirm('Cancelar esta consulta?')) return;
    try {
      await api.patch(`/consultas/${consulta.id}`, { status });
      carregar();
    } catch (falha) {
      alert(mensagemDeErro(falha));
    }
  }

  const visiveis = filtro ? consultas.filter((c) => c.status === filtro) : consultas;

  return (
    <section>
      <div className="barra">
        <label>
          Status:{' '}
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todos</option>
            <option value="agendada">Agendadas</option>
            <option value="realizada">Realizadas</option>
            <option value="cancelada">Canceladas</option>
          </select>
        </label>
        <button className="secundario" onClick={carregar}>Atualizar</button>
      </div>

      {erro && <p className="erro">{erro}</p>}
      {carregando && <p>Carregando...</p>}
      {!carregando && visiveis.length === 0 && <p>Nenhuma consulta encontrada.</p>}

      {visiveis.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Data/hora</th>
              <th>Paciente</th>
              <th>Médico</th>
              <th>Status</th>
              <th>Observações</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visiveis.map((c) => (
              <tr key={c.id}>
                <td>{formatarDataHora(c.data_hora)}</td>
                <td>{c.paciente_nome}</td>
                <td>
                  {c.medico_nome}
                  {c.medico_especialidade && <small> ({c.medico_especialidade})</small>}
                </td>
                <td><Status valor={c.status} /></td>
                <td className="obs">{c.observacoes}</td>
                <td className="acoes">
                  {c.status === 'agendada' && (
                    <>
                      <button className="secundario" onClick={() => setEditando(c)}>Remarcar</button>
                      <button className="perigo" onClick={() => mudarStatus(c, 'cancelada')}>Cancelar</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {editando && (
        <EditarConsulta
          consulta={editando}
          onFechar={() => setEditando(null)}
          onSalvo={() => {
            setEditando(null);
            carregar();
          }}
        />
      )}
    </section>
  );
}

function EditarConsulta({ consulta, onFechar, onSalvo }) {
  const [dataHora, setDataHora] = useState(paraInputDataHora(consulta.data_hora));
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function salvar(e) {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      if (dataHora === paraInputDataHora(consulta.data_hora)) return onFechar();

      await api.patch(`/consultas/${consulta.id}`, { data_hora: dataHora });
      onSalvo();
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="fundo-modal" onClick={onFechar}>
      <form className="modal formulario" onSubmit={salvar} onClick={(e) => e.stopPropagation()}>
        <h2>Remarcar consulta</h2>
        <p>
          {consulta.paciente_nome} com {consulta.medico_nome}
        </p>

        <label>
          Nova data e hora
          <input type="datetime-local" value={dataHora} onChange={(e) => setDataHora(e.target.value)} required />
        </label>

        {erro && <p className="erro">{erro}</p>}

        <div className="botoes">
          <button type="button" className="secundario" onClick={onFechar}>Voltar</button>
          <button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
        </div>
      </form>
    </div>
  );
}
