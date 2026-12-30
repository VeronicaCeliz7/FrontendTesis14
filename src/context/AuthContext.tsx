import { createContext, useContext, useState, ReactNode } from 'react';

// Misma clave que usan los clientes de axios para mandar X-Empresa-Id
export const EMPRESA_ACTIVA_KEY = 'empresa_activa_id';

// Mismos niveles que el backend (auth.internal)
export type RolEmpresa = 'lectura' | 'operario' | 'encargado' | 'dueno';
export const NIVEL_ROL: Record<RolEmpresa, number> = {
  lectura: 1,
  operario: 2,
  encargado: 3,
  dueno: 4,
};

export interface EmpresaUsuario {
  id: number;
  nombre: string;
  rol: RolEmpresa;
}

interface AuthContextType {
  token: string | null;
  user: any | null;
  isAuthenticated: boolean;
  loading: boolean;
  empresas: EmpresaUsuario[];
  empresaActiva: EmpresaUsuario | null;
  rol: RolEmpresa | null;
  puede: (rolMinimo: RolEmpresa) => boolean;
  cambiarEmpresa: (empresaId: number) => void;
  login: (token: string, user: any) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Elige la empresa guardada si sigue en la lista; si no, la que mandó el backend o la primera
function elegirEmpresa(user: any | null): EmpresaUsuario | null {
  const empresas: EmpresaUsuario[] = user?.empresas || [];
  if (empresas.length === 0) return null;
  const guardada = Number(localStorage.getItem(EMPRESA_ACTIVA_KEY));
  return (
    empresas.find((e) => e.id === guardada) ||
    empresas.find((e) => e.id === user?.empresa_activa?.id) ||
    empresas[0]
  );
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem('token')
  );
  const [user, setUser] = useState<any | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [empresaActiva, setEmpresaActiva] = useState<EmpresaUsuario | null>(() => {
    const saved = localStorage.getItem('user');
    const e = elegirEmpresa(saved ? JSON.parse(saved) : null);
    if (e) localStorage.setItem(EMPRESA_ACTIVA_KEY, String(e.id));
    return e;
  });

  const [loading, _setLoading] = useState(false);

  const empresas: EmpresaUsuario[] = user?.empresas || [];
  const rol = empresaActiva?.rol ?? null;

  // ¿El usuario tiene al menos este rol en la empresa activa?
  // Si es una sesión vieja sin datos de empresa, no oculta nada:
  // el backend igual controla y responde 403 si no corresponde.
  const puede = (rolMinimo: RolEmpresa) => {
    if (!rol) return empresas.length === 0;
    return NIVEL_ROL[rol] >= NIVEL_ROL[rolMinimo];
  };

  const cambiarEmpresa = (empresaId: number) => {
    const e = empresas.find((x) => x.id === empresaId);
    if (!e) return;
    localStorage.setItem(EMPRESA_ACTIVA_KEY, String(e.id));
    setEmpresaActiva(e);
  };

  const login = (token: string, user: any) => {
    setToken(token);
    setUser(user);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));

    const e = elegirEmpresa(user);
    if (e) localStorage.setItem(EMPRESA_ACTIVA_KEY, String(e.id));
    else localStorage.removeItem(EMPRESA_ACTIVA_KEY);
    setEmpresaActiva(e);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setEmpresaActiva(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem(EMPRESA_ACTIVA_KEY);
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated,
        loading,
        empresas,
        empresaActiva,
        rol,
        puede,
        cambiarEmpresa,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook para usar el contexto en cualquier pantalla: const { puede } = useAuth();
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth tiene que usarse dentro de AuthProvider');
  return ctx;
};
