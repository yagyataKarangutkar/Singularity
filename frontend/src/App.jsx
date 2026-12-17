import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/shared/Layout.jsx';
import LandingPage from './pages/landing/LandingPage.jsx';
import LoginPage from './pages/login/LoginPage.jsx';
import NewEmergency from './pages/crew/NewEmergency.jsx';
import Recommendations from './pages/crew/Recommendations.jsx';
import Navigation from './pages/crew/Navigation.jsx';
import Handover from './pages/crew/Handover.jsx';
import HospitalDashboard from './pages/hospital/HospitalDashboard.jsx';
import SimulationPage from './pages/simulation/SimulationPage.jsx';
import DispatchPage from './pages/dispatch/DispatchPage.jsx';
import FamilyPage from './pages/family/FamilyPage.jsx';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/crew/new-emergency" element={<NewEmergency />} />
        <Route path="/crew/recommendations" element={<Recommendations />} />
        <Route path="/crew/navigation" element={<Navigation />} />
        <Route path="/crew/handover" element={<Handover />} />
        <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
        <Route path="/simulation" element={<SimulationPage />} />
        <Route path="/dispatch" element={<DispatchPage />} />
        <Route path="/family/:token" element={<FamilyPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
