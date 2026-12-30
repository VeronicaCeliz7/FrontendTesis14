// src/components/common/SelectorEmpresa.tsx
// Responsabilidad única: elegir con qué empresa se trabaja.
// Si el usuario está en una sola empresa, no muestra nada.
import { useAuth } from '../../context/AuthContext'; // 👈 ajustá la ruta si tu AuthContext está en otra carpeta

const NOMBRE_ROL: Record<string, string> = {
  dueno: 'Dueño',
  encargado: 'Encargado',
  operario: 'Operario',
  lectura: 'Lectura',
};

export const SelectorEmpresa = () => {
  const { empresas, empresaActiva, cambiarEmpresa } = useAuth();

  if (empresas.length <= 1) return null;

  const handleCambio = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = Number(e.target.value);
    if (id === empresaActiva?.id) return;
    cambiarEmpresa(id);
    // Todos los datos en pantalla son de la empresa anterior:
    // se vuelve al inicio para que cada pantalla cargue los de la nueva.
    window.location.assign('/');
  };

  return (
    <select
      value={empresaActiva?.id ?? ''}
      onChange={handleCambio}
      title="Empresa con la que estás trabajando"
      className="px-2 py-1 border rounded-lg text-xs sm:text-sm bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
    >
      {empresas.map((emp) => (
        <option key={emp.id} value={emp.id}>
          🏢 {emp.nombre} · {NOMBRE_ROL[emp.rol] ?? emp.rol}
        </option>
      ))}
    </select>
  );
};
