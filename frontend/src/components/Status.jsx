import { NOME_STATUS } from '../utils/formato';

export default function Status({ valor }) {
  return <span className={`status status-${valor}`}>{NOME_STATUS[valor] || valor}</span>;
}
