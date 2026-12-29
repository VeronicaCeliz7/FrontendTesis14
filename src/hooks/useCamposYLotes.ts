import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  listarLotesPorCampo,
  crearLote,
  actualizarLote,
  eliminarLote,
} from '../services/lotes.service';
import { listarCampos, crearCampo, Campo } from '../services/campos.service';
import { listarMediciones } from '../services/mediciones.service';
import { obtenerUltimaDecision } from '../services/decisiones.service';
import { DecisionCorte } from '../types/DecisionCorte';
import { GeoJSONPolygon } from '../utils/geo.utils';
import api from '../lib/axios';

const FUENTES_VALIDAS = new Set(['copernicus', 'gee_radar', 'gee']);

export const useCamposYLotes = (searchQuery: string) => {
  const [campos, setCampos] = useState<Campo[]>([]);
  const [campoSeleccionado, setCampoSeleccionado] = useState<Campo | null>(null);
  const [lotes, setLotes] = useState<any[]>([]);
  const [filteredLotes, setFilteredLotes] = useState<any[]>([]);
  const [ultimosNDVI, setUltimosNDVI] = useState<Map<number, number>>(new Map());
  const [decisiones, setDecisiones] = useState<Map<number, DecisionCorte>>(new Map());
  const [cargandoCampos, setCargandoCampos] = useState(true);
  const [cargandoLotes, setCargandoLotes] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const cargarCampos = useCallback(async () => {
    try {
      const data = await listarCampos();
      if (!mountedRef.current) return;
      setCampos(data);
      if (data.length > 0) {
        setCampoSeleccionado((prev) => prev ?? data[0]);
      }
    } catch (error) {
      console.error('Error cargando campos:', error);
      toast.error('Error al cargar los campos');
    } finally {
      if (mountedRef.current) setCargandoCampos(false);
    }
  }, []);

  const cargarLotesDelCampo = useCallback(async (campo: Campo | null) => {
    if (!campo) {
      setLotes([]);
      setFilteredLotes([]);
      setUltimosNDVI(new Map());
      setDecisiones(new Map());
      return;
    }

    setCargandoLotes(true);
    try {
      const data = await listarLotesPorCampo(campo.id);
      if (!mountedRef.current) return;

      setLotes(data);
      setFilteredLotes(data);

      const resultados = await Promise.all(
        data.map(async (lote: any) => {
          const [mediciones, decision] = await Promise.all([
            listarMediciones(lote.id).catch(() => []),
            obtenerUltimaDecision(lote.id).catch(() => null),
          ]);

          const validas = mediciones
            .filter((m: any) => FUENTES_VALIDAS.has(m.fuente) && m.ndvi != null)
            .sort((a: any, b: any) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

          return {
            loteId: lote.id,
            ndvi: validas.length > 0 ? validas[0].ndvi : null,
            decision,
          };
        })
      );

      if (!mountedRef.current) return;

      const nuevoMapNDVI = new Map<number, number>();
      const nuevoMapDecisiones = new Map<number, DecisionCorte>();

      resultados.forEach(({ loteId, ndvi, decision }) => {
        if (ndvi !== null) nuevoMapNDVI.set(loteId, ndvi);
        if (decision) nuevoMapDecisiones.set(loteId, decision);
      });

      setUltimosNDVI(nuevoMapNDVI);
      setDecisiones(nuevoMapDecisiones);
    } catch (error) {
      console.error('Error cargando lotes:', error);
      toast.error('Error al cargar los lotes');
    } finally {
      if (mountedRef.current) setCargandoLotes(false);
    }
  }, []);

  useEffect(() => {
    cargarCampos();
  }, [cargarCampos]);

  useEffect(() => {
    cargarLotesDelCampo(campoSeleccionado);
  }, [campoSeleccionado, cargarLotesDelCampo]);

  useEffect(() => {
    if (!campoSeleccionado) return;
    api
      .get('/mediciones/verificar-recoleccion')
      .then(() => {
        if (mountedRef.current) cargarLotesDelCampo(campoSeleccionado);
      })
      .catch((err) => {
        console.error('❌ [AUTO-TRIGGER] Error:', err);
      });
  }, [campoSeleccionado, cargarLotesDelCampo]);

  useEffect(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      setFilteredLotes(lotes);
      return;
    }

    const campoEncontrado = campos.find((c) => c.nombre?.toLowerCase().includes(query));
    if (campoEncontrado && campoEncontrado.id !== campoSeleccionado?.id) {
      setCampoSeleccionado(campoEncontrado);
      return;
    }

    if (campoEncontrado) {
      setFilteredLotes(lotes);
    } else {
      setFilteredLotes(lotes.filter((l) => l.nombre?.toLowerCase().includes(query)));
    }
  }, [searchQuery, campos, lotes, campoSeleccionado]);

  const agregarCampo = async (nombre: string) => {
    setIsUpdating(true);
    try {
      const nuevo = await crearCampo({
        nombre: nombre.trim(),
        ubicacion: 'Córdoba, Argentina',
        latitud_centro: -32.1612,
        longitud_centro: -63.4616,
      });
      await cargarCampos();
      if (nuevo) setCampoSeleccionado(nuevo);
      toast.success(`✅ Campo "${nombre}" creado`);
      return true;
    } catch (error) {
      console.error('Error creando campo:', error);
      toast.error('Error al crear el campo');
      return false;
    } finally {
      if (mountedRef.current) setIsUpdating(false);
    }
  };

  const agregarLote = async (nombre: string, geojson: GeoJSONPolygon, hectareas: number) => {
    if (!campoSeleccionado) return false;
    setIsUpdating(true);
    try {
      await crearLote(nombre.trim(), geojson, hectareas, campoSeleccionado.id);
      await cargarLotesDelCampo(campoSeleccionado);
      toast.success(`✅ Lote "${nombre}" guardado`);
      return true;
    } catch (error) {
      console.error('Error guardando lote:', error);
      toast.error('Error al guardar el lote');
      return false;
    } finally {
      if (mountedRef.current) setIsUpdating(false);
    }
  };

  const editarLote = async (
    id: number,
    datos: { nombre: string; hectareas: number; poligono_geojson: any }
  ) => {
    if (!campoSeleccionado) return false;
    setIsUpdating(true);
    try {
      await actualizarLote(id, { ...datos, campo_id: campoSeleccionado.id });
      await cargarLotesDelCampo(campoSeleccionado);
      toast.success(`✅ Lote "${datos.nombre}" actualizado`);
      return true;
    } catch (error: any) {
      console.error('Error actualizando lote:', error);
      toast.error(error?.response?.data?.error || 'Error al actualizar el lote');
      return false;
    } finally {
      if (mountedRef.current) setIsUpdating(false);
    }
  };

  const borrarLote = async (id: number, nombre: string) => {
    if (!campoSeleccionado) return false;
    setIsUpdating(true);
    try {
      await eliminarLote(id, campoSeleccionado.id);
      await cargarLotesDelCampo(campoSeleccionado);
      toast.success(`🗑️ Lote "${nombre}" eliminado`);
      return true;
    } catch (error) {
      console.error('Error eliminando lote:', error);
      toast.error('Error al eliminar el lote');
      return false;
    } finally {
      if (mountedRef.current) setIsUpdating(false);
    }
  };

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
    agregarCampo,
    agregarLote,
    editarLote,
    borrarLote,
  };
};
