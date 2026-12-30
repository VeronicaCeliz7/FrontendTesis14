import { ReactNode, useState, useEffect } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { BusquedaProvider, useBusqueda } from '@/context/BusquedaContext';

interface LayoutProps {
  children: ReactNode;
  onSearch?: (query: string) => void;
  searchPlaceholder?: string;
}

// El Layout solo arma la estructura (menú, encabezado y contenido).
// El texto del buscador viaja por BusquedaContext a la pantalla abierta.
export default function Layout(props: LayoutProps) {
  return (
    <BusquedaProvider>
      <LayoutContenido {...props} />
    </BusquedaProvider>
  );
}

function LayoutContenido({
  children,
  onSearch,
  searchPlaceholder = "Buscar lote o campo...",
}: LayoutProps) {
  const { setTexto } = useBusqueda();

  // Persistir el estado del menú en localStorage
  const [sidebarAbierto, setSidebarAbierto] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('alfalfatrace.sidebar-abierto') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('alfalfatrace.sidebar-abierto', String(sidebarAbierto));
    } catch {
      // Ignorar errores de localStorage (modo privado, etc.)
    }
  }, [sidebarAbierto]);

  const handleSearch = (query: string) => {
    setTexto(query);
    if (onSearch) onSearch(query); // se mantiene por compatibilidad
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Overlay oscuro (todas las pantallas, cuando el sidebar está abierto) */}
      {sidebarAbierto && (
        <div
          className="fixed inset-0 bg-black/50 z-[9998] transition-opacity"
          onClick={() => setSidebarAbierto(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <Sidebar
        abierto={sidebarAbierto}
        onCerrar={() => setSidebarAbierto(false)}
      />

      {/* Contenido principal */}
      <div className="flex flex-1 flex-col min-w-0">
        <Header
          onSearch={handleSearch}
          placeholder={searchPlaceholder}
          onToggleSidebar={() => setSidebarAbierto(!sidebarAbierto)}
        />

        <main className="flex-1 overflow-y-auto p-3 sm:p-4 bg-gray-50/50 dark:bg-gray-950/50">
          {children}
        </main>
      </div>
    </div>
  );
}
