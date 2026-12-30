// src/hooks/useLotes.ts
// Responsabilidad única: los lotes de un campo y crear, editar y borrar lotes.
// No sabe de NDVI, decisiones, búsqueda ni permisos.
import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  listarLotesPorCampo,
  crearLote,
  actualizarLote,
  eliminarLote,
} from '../services/lotes.service';
import { Campo } from '../services/campos.service';
import { GeoJSONPolygon } from '../utils/geo.utils';
import { useMountedRef } from './useMountedRef';

export const useLotes = (campo: Campo | null) => {
  const [lotes, setLotes] = useState<any[]>([]);
  const [cargandoLotes, setCargandoLotes] = useState(false);
  const mountedRef = useMountedRef();
  // Evita que una respuesta vieja (de otro campo) pise a la nueva
  const pedidoRef = useRef(0);

  const recargarLotes = useCallback(async () => {
    const pedido = ++pedidoRef.current;

    if (!campo) {
      setLotes([]);
      return;
    }

    setCargandoLotes(true);
    try {
      const data = await listarLotesPorCampo(campo.id);
      if (!mountedRef.current || pedido !== pedidoRef.current) return;
      setLotes(data);
    } catch (error) {
      console.error('Error cargando lotes:', error);
      toast.error('Error al cargar los lotes');
    } finally {
      if (mountedRef.current && pedido === pedidoRef.current) setCargandoLotes(false);
    }
  }, [campo, mountedRef]);

  useEffect(() => {
    recargarLotes();
  }, [recargarLotes]);

  const agregarLote = async (
    nombre: string,
    geojson: GeoJSONPolygon,
    hectareas: number
  ): Promise<boolean> => {
    if (!campo) return false;
    try {
      await crearLote(nombre.trim(), geojson, hectareas, campo.id);
      await recargarLotes();
      toast.success(`✅ Lote "${nombre}" guardado`);
      return true;
    } catch (error: any) {
      console.error('Error guardando lote:', error);
      toast.error(error?.response?.data?.error || 'Error al guardar el lote');
      return false;
    }
  };

  const editarLote = async (
    id: number,
    datos: { nombre: string; hectareas: number; poligono_geojson: any }
  ): Promise<boolean> => {
    if (!campo) return false;
    try {
      await actualizarLote(id, { ...datos, campo_id: campo.id });
      await recargarLotes();
      toast.success(`✅ Lote "${datos.nombre}" actualizado`);
      return true;
    } catch (error: any) {
      console.error('Error actualizando lote:', error);
      toast.error(error?.response?.data?.error || 'Error al actualizar el lote');
      return false;
    }
  };

  const borrarLote = async (id: number, nombre: string): Promise<boolean> => {
    if (!campo) return false;
    try {
      await eliminarLote(id, campo.id);
      await recargarLotes();
      toast.success(`🗑️ Lote "${nombre}" eliminado`);
      return true;
    } catch (error: any) {
      console.error('Error eliminando lote:', error);
      toast.error(error?.response?.data?.error || 'Error al eliminar el lote');
      return false;
    }
  };

  return {
    lotes,
    cargandoLotes,
    recargarLotes,
    agregarLote,
    editarLote,
    borrarLote,
  };
};
