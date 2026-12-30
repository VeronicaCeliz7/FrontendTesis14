// src/hooks/useVentasYStock.ts
// FACHADA: junta los hooks chicos y devuelve lo mismo que antes (más "permisos"),
// así la pantalla de ventas no cambia. Acá solo se coordina qué lote está elegido
// y se controla el permiso antes de borrar.
import toast from 'react-hot-toast';
import { useLoteSeleccionable } from './useLoteSeleccionable';
import { useVentasDeLote } from './useVentasDeLote';
import { usePermisos } from './usePermisos';

export const useVentasYStock = () => {
  const permisos = usePermisos();

  const { lotes, loteSeleccionadoId, setLoteSeleccionadoId, loteActual } =
    useLoteSeleccionable();

  const {
    stock,
    ventas,
    cargando,
    recargar,
    borrarVenta: borrarVentaBase,
  } = useVentasDeLote(loteSeleccionadoId);

  const borrarVenta = async (ventaId: number) => {
    if (!permisos.ventas.borrar) {
      toast.error('Necesitás rol encargado o superior para borrar ventas');
      return false;
    }
    return borrarVentaBase(ventaId);
  };

  return {
    lotes,
    loteSeleccionadoId,
    setLoteSeleccionadoId,
    loteActual,
    stock,
    ventas,
    cargando,
    recargarDatos: recargar,
    permisos, // 👈 nuevo: para ocultar botones en la pantalla
    borrarVenta,
  };
};
