import { NavLink } from 'react-router-dom';
import { Home, Map, Sprout, X, Mic, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import AlfalfaTraceLogo from '@/components/ui/AlfalfaTraceLogo';
import { usePermisos } from '@/hooks/usePermisos';

interface NavItem {
  path: string;
  label: string;
  icon: typeof Home;
  soloSi?: (permisos: ReturnType<typeof usePermisos>) => boolean; // si no se pasa, lo ve todo el mundo
}

const navItems: NavItem[] = [
  { path: '/', label: 'Stock y ventas', icon: Home },
  { path: '/labores', label: 'Labores', icon: Sprout },
  { path: '/lotes', label: 'Mis lotes', icon: Map },
  { path: '/notas', label: 'Mis Notas', icon: Mic },
  { path: '/equipo', label: 'Equipo', icon: Users, soloSi: (p) => p.equipo.gestionar }, // solo dueño
];

interface SidebarProps {
  abierto?: boolean;
  onCerrar?: () => void;
}

export function Sidebar({ abierto = false, onCerrar }: SidebarProps) {
  const permisos = usePermisos();
  const itemsVisibles = navItems.filter((item) => !item.soloSi || item.soloSi(permisos));

  return (
    <aside
      className={cn(
        "w-72 md:w-64 h-full border-r bg-white dark:bg-gray-950 flex flex-col shadow-lg z-[9999]",
        "fixed top-0 left-0 transition-transform duration-300 ease-in-out",
        abierto ? "translate-x-0" : "-translate-x-full"
      )}
    >
      {/* Header del sidebar */}
      <div className="flex h-20 items-center gap-3 border-b px-4 flex-shrink-0">
        <AlfalfaTraceLogo size={44} showText={false} animated={true} />

        <div className="flex-1 min-w-0">
          <span className="block text-lg font-extrabold text-gray-900 dark:text-white truncate">
            AlfaTrace
          </span>
          <span className="block text-xs font-medium text-gray-600 dark:text-gray-300 truncate">
            Trazabilidad digital
          </span>
        </div>

        <button
          onClick={onCerrar}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex-shrink-0"
          aria-label="Cerrar menú"
        >
          <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
        </button>
      </div>

      {/* Menú */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {itemsVisibles.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => onCerrar?.()}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-4 rounded-xl px-5 py-4 text-base font-semibold transition-all duration-200",
                isActive
                  ? "bg-[#0f7a50]/10 text-[#064e3b] dark:bg-[#0f7a50]/20 dark:text-[#34d399]"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={cn(
                    "h-6 w-6 transition-colors stroke-[2.5]",
                    isActive ? "text-[#0f7a50] dark:text-[#34d399]" : "text-muted-foreground"
                  )}
                />
                <span className="text-base font-semibold">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
