import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UpdatePasswordPage from './pages/UpdatePasswordPage';
import CampoPage from './pages/CampoPage';
import DashboardPage from './pages/DashboardPage';
import LotesPage from './pages/LotesPage';
import LaboresPage from './pages/LaboresPage';
import AlertasPage from './pages/AlertasPage';
import NotasPage from './pages/NotasPage';
import EquipoPage from './pages/EquipoPage';
import { CookieBanner } from './components/common/CookieBanner';
import { BotonFlotanteGrabador } from './components/lotes/BotonFlotanteGrabador';

// Pantallas privadas: un solo Layout (menú + encabezado con buscador) para todas.
// El texto del buscador viaja por BusquedaContext, no por props.
function LayoutPrivado() {
  return (
    <ProtectedRoute>
      <Layout>
        <Outlet />
      </Layout>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { background: '#363636', color: '#fff', padding: '16px', borderRadius: '8px' },
              success: { duration: 3000, iconTheme: { primary: '#22c55e', secondary: '#fff' } },
              error: { duration: 4000, iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />

          <Routes>
            {/* Públicas */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registro" element={<RegisterPage />} />
            <Route path="/update-password" element={<UpdatePasswordPage />} />
            <Route path="/campo" element={<CampoPage />} />

            {/* Privadas */}
            <Route element={<LayoutPrivado />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/lotes" element={<LotesPage />} />
              <Route path="/labores" element={<LaboresPage />} />
              <Route path="/alertas" element={<AlertasPage />} />
              <Route path="/notas" element={<NotasPage />} />
              <Route path="/equipo" element={<EquipoPage />} />
            </Route>
          </Routes>

          <BotonFlotanteGrabador />
          <CookieBanner />
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
