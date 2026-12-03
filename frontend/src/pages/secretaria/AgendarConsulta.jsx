import { useEffect, useState } from 'react';
import api, { mensagemDeErro } from '../../services/api';

// RF02: agendar consulta escolhendo paciente e médico da lista
export default function AgendarConsulta() {
  const [pacientes, setPacientes] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [pacienteId, setPacienteId] = useState('');
  const [medicoId, setMedicoId] = useState('');
  const [dataHora, setDataHora] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/usuarios?perfil=paciente'), api.get('/usuarios?perfil=medico')])
      .then(([p, m]) => {
        setPacientes(p.data);
        setMedicos(m.data);
      })
      .catch((falha) => setErro(mensagemDeErro(falha)));
  }, []);

  async function agendar(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setSalvando(true);
    try {
      const dados = { paciente_id: Number(pacienteId), medico_id: Number(medicoId), data_hora: dataHora };
      if (observacoes.trim()) dados.observacoes = observacoes;
      const { data } = await api.post('/consultas', dados);
      setSucesso(data.mensagem);
      setDataHora('');
      setObservacoes('');
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={agendar}>
      <label>
        Paciente
        <select value={pacienteId} onChange={(e) => setPacienteId(e.target.value)} required>
          <option value="">Selecione</option>
          {pacientes.map((p) => (
            <option key={p.id} value={p.id}>{p.nome}</option>
          ))}
        </select>
      </label>

      <label>
        Médico
        <select value={medicoId} onChange={(e) => setMedicoId(e.target.value)} required>
          <option value="">Selecione</option>
          {medicos.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome}{m.especialidade ? ` - ${m.especialidade}` : ''}
            </option>
          ))}
        </select>
      </label>

      <label>
        Data e hora
        <input type="datetime-local" value={dataHora} onChange={(e) => setDataHora(e.target.value)} required />
      </label>

      <label>
        Observações (opcional)
        <textarea rows="3" value={observacoes} onChange={(e) => setObservacoes(e.target.value)} />
      </label>

      {erro && <p className="erro">{erro}</p>}
      {sucesso && <p className="sucesso">{sucesso}</p>}

      <button type="submit" disabled={salvando}>{salvando ? 'Agendando...' : 'Agendar'}</button>
    </form>
  );
}
