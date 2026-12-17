import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/shared/Layout'
import Handover from './pages/crew/Handover'
import Navigation from './pages/crew/Navigation'
import NewEmergency from './pages/crew/NewEmergency'
import Recommendations from './pages/crew/Recommendations'
import DispatchPage from './pages/dispatch/DispatchPage'
import FamilyPage from './pages/family/FamilyPage'
import HospitalDashboard from './pages/hospital/HospitalDashboard'
import LandingPage from './pages/landing/LandingPage'
import RolePicker from './pages/login/RolePicker'
import SimulationPage from './pages/simulation/SimulationPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<RolePicker />} />
          <Route path="/crew/new-emergency" element={<NewEmergency />} />
          <Route path="/crew/recommendations" element={<Recommendations />} />
          <Route path="/crew/navigation" element={<Navigation />} />
          <Route path="/crew/handover" element={<Handover />} />
          <Route path="/hospital/dashboard" element={<HospitalDashboard />} />
          <Route path="/simulation" element={<SimulationPage />} />
          <Route path="/dispatch" element={<DispatchPage />} />
          <Route path="/family/:token" element={<FamilyPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
