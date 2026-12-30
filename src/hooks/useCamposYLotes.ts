// src/hooks/useCamposYLotes.ts
// FACHADA: junta los hooks chicos y devuelve lo mismo que antes (más "permisos"),
// así la pantalla que lo usa no cambia. Acá solo se coordina:
//   - qué campo está activo y sus lotes
//   - el estado "isUpdating" mientras se guarda
//   - el control de permisos antes de cada acción
import { useState } from 'react';
import toast from 'react-hot-toast';
import { GeoJSONPolygon } from '../utils/geo.utils';
import { useMountedRef } from './useMountedRef';
import { usePermisos } from './usePermisos';
import { useCampos } from './useCampos';
import { useLotes } from './useLotes';
import { useIndicadoresLotes } from './useIndicadoresLotes';
import { useAutoRecoleccion } from './useAutoRecoleccion';
import { useBusquedaLotes } from './useBusquedaLotes';

export const useCamposYLotes = (searchQuery: string) => {
  const permisos = usePermisos();
  const mountedRef = useMountedRef();
  const [isUpdating, setIsUpdating] = useState(false);

  const {
    campos,
    campoSeleccionado,
    setCampoSeleccionado,
    cargandoCampos,
    agregarCampo: crearCampoBase,
  } = useCampos();

  const {
    lotes,
    cargandoLotes,
    recargarLotes,
    agregarLote: crearLoteBase,
    editarLote: editarLoteBase,
    borrarLote: borrarLoteBase,
  } = useLotes(campoSeleccionado);

  const { ultimosNDVI, decisiones } = useIndicadoresLotes(lotes);

  useAutoRecoleccion(campoSeleccionado, recargarLotes);

  const filteredLotes = useBusquedaLotes(
    searchQuery,
    campos,
    lotes,
    campoSeleccionado,
    setCampoSeleccionado
  );

  // Envuelve una acción: controla el permiso y marca isUpdating mientras corre
  const ejecutar = async (
    permitido: boolean,
    mensajeSinPermiso: string,
    accion: () => Promise<boolean>
  ): Promise<boolean> => {
    if (!permitido) {
      toast.error(mensajeSinPermiso);
      return false;
    }
    setIsUpdating(true);
    try {
      return await accion();
    } finally {
      if (mountedRef.current) setIsUpdating(false);
    }
  };

  const agregarCampo = (nombre: string) =>
    ejecutar(permisos.campos.crear, 'Necesitás rol encargado o superior para crear campos', () =>
      crearCampoBase(nombre)
    );

  const agregarLote = (nombre: string, geojson: GeoJSONPolygon, hectareas: number) =>
    ejecutar(permisos.lotes.crear, 'Necesitás rol encargado o superior para crear lotes', () =>
      crearLoteBase(nombre, geojson, hectareas)
    );

  const editarLote = (
    id: number,
    datos: { nombre: string; hectareas: number; poligono_geojson: any }
  ) =>
    ejecutar(permisos.lotes.editar, 'Necesitás rol encargado o superior para editar lotes', () =>
      editarLoteBase(id, datos)
    );

  const borrarLote = (id: number, nombre: string) =>
    ejecutar(permisos.lotes.borrar, 'Solo el dueño puede eliminar lotes', () =>
      borrarLoteBase(id, nombre)
    );

  return {
    campos,
    campoSeleccionado,
    setCampoSeleccionado,
    lotes,
    filteredLotes,
    ultimosNDVI,
    decisiones,
    cargandoCampos,
    cargandoLotes,
    isUpdating,
    permisos, // 👈 nuevo: para ocultar botones en la pantalla
    agregarCampo,
    agregarLote,
    editarLote,
    borrarLote,
  };
};
