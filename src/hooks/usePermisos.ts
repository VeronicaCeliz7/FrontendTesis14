// src/hooks/usePermisos.ts
// Responsabilidad única: traducir el rol de la empresa activa en qué acciones se pueden hacer.
// Es el mismo criterio que exige el backend con requiereRol(...). No toca datos.
import { useAuth } from '../context/AuthContext'; // 👈 ajustá la ruta si tu AuthContext está en otra carpeta

export const usePermisos = () => {
  const { puede } = useAuth();

  return {
    campos: {
      crear: puede('encargado'),
      borrar: puede('dueno'),
    },
    lotes: {
      crear: puede('encargado'),
      editar: puede('encargado'),
      borrar: puede('dueno'),
    },
    labores: {
      cargar: puede('operario'),
      borrar: puede('encargado'),
    },
    equipo: {
      gestionar: puede('dueno'),
    },
    ventas: {
      cargar: puede('encargado'),
      borrar: puede('encargado'),
    },
  };
};

export type Permisos = ReturnType<typeof usePermisos>;
