import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import PainelSecretaria from './pages/PainelSecretaria';
import PainelMedico from './pages/PainelMedico';
import PainelPaciente from './pages/PainelPaciente';
import RotaProtegida from './RotaProtegida';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/secretaria"
        element={<RotaProtegida perfil="secretaria"><PainelSecretaria /></RotaProtegida>}
      />
      <Route
        path="/medico"
        element={<RotaProtegida perfil="medico"><PainelMedico /></RotaProtegida>}
      />
      <Route
        path="/paciente"
        element={<RotaProtegida perfil="paciente"><PainelPaciente /></RotaProtegida>}
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
