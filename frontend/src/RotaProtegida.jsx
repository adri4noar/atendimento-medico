import { Navigate } from 'react-router-dom';
import { lerToken, lerUsuario } from './services/api';
import { PAINEL_DO_PERFIL } from './pages/Login';

// sem login volta pro /login; perfil errado vai pro próprio painel
// (quem garante de verdade é o backend, aqui é só navegação)
export default function RotaProtegida({ perfil, children }) {
  const usuario = lerUsuario();
  if (!lerToken() || !usuario) return <Navigate to="/login" replace />;
  if (usuario.perfil !== perfil) return <Navigate to={PAINEL_DO_PERFIL[usuario.perfil]} replace />;
  return children;
}
