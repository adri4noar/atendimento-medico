import { useState } from 'react';
import api, { mensagemDeErro } from '../../services/api';

const VAZIO = {
  nome: '',
  email: '',
  senha: '',
  perfil: 'paciente',
  crm: '',
  especialidade: '',
  cpf: '',
  telefone: '',
};

// RF01: cadastro de médico, secretária ou paciente
export default function CadastrarUsuario() {
  const [form, setForm] = useState(VAZIO);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [salvando, setSalvando] = useState(false);

  function mudar(campo) {
    return (e) => setForm({ ...form, [campo]: e.target.value });
  }

  async function cadastrar(e) {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setSalvando(true);
    try {
      // só manda os campos do perfil escolhido
      const dados = { nome: form.nome, email: form.email, senha: form.senha, perfil: form.perfil };
      if (form.perfil === 'medico') {
        dados.crm = form.crm;
        dados.especialidade = form.especialidade;
      }
      if (form.perfil === 'paciente') {
        dados.cpf = form.cpf;
        dados.telefone = form.telefone;
      }
      const { data } = await api.post('/auth/register', dados);
      setSucesso(`${data.mensagem} (${data.usuario.nome})`);
      setForm({ ...VAZIO, perfil: form.perfil });
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={cadastrar}>
      <label>
        Perfil
        <select value={form.perfil} onChange={mudar('perfil')}>
          <option value="paciente">Paciente</option>
          <option value="medico">Médico</option>
          <option value="secretaria">Secretária</option>
        </select>
      </label>

      <label>
        Nome
        <input value={form.nome} onChange={mudar('nome')} required />
      </label>

      <label>
        E-mail
        <input type="email" value={form.email} onChange={mudar('email')} required />
      </label>

      <label>
        Senha (mínimo 6 caracteres)
        <input type="password" value={form.senha} onChange={mudar('senha')} minLength={6} required autoComplete="new-password" />
      </label>

      {form.perfil === 'medico' && (
        <>
          <label>
            CRM
            <input value={form.crm} onChange={mudar('crm')} />
          </label>
          <label>
            Especialidade
            <input value={form.especialidade} onChange={mudar('especialidade')} />
          </label>
        </>
      )}

      {form.perfil === 'paciente' && (
        <>
          <label>
            CPF
            <input value={form.cpf} onChange={mudar('cpf')} placeholder="000.000.000-00" />
          </label>
          <label>
            Telefone
            <input value={form.telefone} onChange={mudar('telefone')} placeholder="(83) 99999-0000" />
          </label>
        </>
      )}

      {erro && <p className="erro">{erro}</p>}
      {sucesso && <p className="sucesso">{sucesso}</p>}

      <button type="submit" disabled={salvando}>{salvando ? 'Cadastrando...' : 'Cadastrar'}</button>
    </form>
  );
}
