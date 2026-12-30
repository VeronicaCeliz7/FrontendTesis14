// src/components/auth/ProtectedRoute.tsx
// Responsabilidad única: decidir si se puede entrar a una pantalla privada.
import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

// Detección de bots (vista previa de WhatsApp y otras redes)
const isBot = () => {
  if (typeof navigator === 'undefined') return false;
  return /bot|whatsapp|facebook|twitter|telegram|linkedin|slack|discord|preview|skype/i.test(navigator.userAgent);
};

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50 dark:bg-gray-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0f7a50]"></div>
      </div>
    );
  }

  if (!isAuthenticated && isBot()) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#064e3b', color: 'white' }}>
        <h1>AlfaTrace - Trazabilidad digital</h1>
      </div>
    );
  }

  // Freno para usuarios pendientes de aprobación
  if (isAuthenticated && user?.estado === 'pendiente') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-green-50 p-4 text-center">
        <h2 className="text-2xl font-bold text-[#064e3b] mb-2">Cuenta en revisión</h2>
        <p className="text-gray-600 max-w-md">
          Tu cuenta está pendiente de aprobación. Por favor, contactate con el administrador de AlfaTrace para que habilite tu acceso.
        </p>
        <button
          onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
          className="mt-6 text-[#0f7a50] underline font-semibold"
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}
