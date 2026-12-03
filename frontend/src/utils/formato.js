// a API devolve "AAAA-MM-DD HH:MM:SS" (sem fuso), então é só remontar o texto
export function formatarDataHora(valor) {
  if (!valor) return '';
  const [data, hora] = valor.split(' ');
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano} ${hora.slice(0, 5)}`;
}

// formato que o <input type="datetime-local"> entende
export function paraInputDataHora(valor) {
  if (!valor) return '';
  return valor.slice(0, 16).replace(' ', 'T');
}

export const NOME_STATUS = {
  agendada: 'Agendada',
  realizada: 'Realizada',
  cancelada: 'Cancelada',
};
