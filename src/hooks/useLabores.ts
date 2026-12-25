import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from './useAuth';
import { listarLotes } from '../services/lotes.service';
import { listarLaboresPorLote, eliminarLabor } from '../services/labores.service';
import { exportarLaboresPDF } from '../utils/exportarLaboresPDF';
import {
  Labor,
  LoteSimple,
  COLUMNAS_LABORES,
  COLUMNAS_LABORES_DEFAULT,
} from '../types/Labor';
import toast from 'react-hot-toast';

export const useLabores = () => {
  const { token } = useAuth();

  const [lotes, setLotes] = useState<LoteSimple[]>([]);
  const [loteSeleccionadoId, setLoteSeleccionadoId] = useState<number | null>(null);
  const [labores, setLabores] = useState<Labor[]>([]);
  const [cargando, setCargando] = useState(false);

  const [filtroDesde, setFiltroDesde] = useState<string>('');
  const [filtroHasta, setFiltroHasta] = useState<string>('');

  const [ordenPor, setOrdenPor] = useState<string>('fecha');
  const [ordenDireccion, setOrdenDireccion] = useState<'asc' | 'desc'>('desc');

  const [columnasVisibles, setColumnasVisibles] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('labores_columnas');
      return saved ? JSON.parse(saved) : COLUMNAS_LABORES_DEFAULT;
    } catch {
      return COLUMNAS_LABORES_DEFAULT;
    }
  });

  const cargarLotes = useCallback(async () => {
    try {
      const data = await listarLotes();
      setLotes(data);
      if (data.length > 0) {
        setLoteSeleccionadoId((prev) => prev ?? data[0].id);
      }
    } catch {
      toast.error('Error al cargar lotes');
    }
  }, []);

  const cargarLabores = useCallback(
    async (loteId: number) => {
      setCargando(true);
      try {
        const filtros = {
          desde: filtroDesde || undefined,
          hasta: filtroHasta || undefined,
        };
        const data = await listarLaboresPorLote(loteId, token!, filtros);
        setLabores(data);
      } catch {
        toast.error('Error al cargar labores');
      } finally {
        setCargando(false);
      }
    },
    [filtroDesde, filtroHasta, token]
  );

  useEffect(() => {
    cargarLotes();
  }, [cargarLotes]);

  useEffect(() => {
    if (loteSeleccionadoId) cargarLabores(loteSeleccionadoId);
  }, [loteSeleccionadoId, cargarLabores]);

  useEffect(() => {
    localStorage.setItem('labores_columnas', JSON.stringify(columnasVisibles));
  }, [columnasVisibles]);

  const toggleColumna = (col: string) => {
    setColumnasVisibles((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const mostrarTodasColumnas = () => setColumnasVisibles(Object.keys(COLUMNAS_LABORES));
  const restablecerColumnas = () => setColumnasVisibles(COLUMNAS_LABORES_DEFAULT);

  const handleOrden = (col: string) => {
    if (ordenPor === col) {
      setOrdenDireccion((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setOrdenPor(col);
      setOrdenDireccion('desc');
    }
  };

  const laboresOrdenadas = useMemo(() => {
    const copia = [...labores];
    copia.sort((a, b) => {
      let valA: any;
      let valB: any;

      switch (ordenPor) {
        case 'fecha':
          valA = new Date(a.fecha).getTime();
          valB = new Date(b.fecha).getTime();
          break;
        case 'categoria':
          valA = a.categoria;
          valB = b.categoria;
          break;
        case 'tipo':
          valA = a.tipo;
          valB = b.tipo;
          break;
        case 'cantidad':
          valA = a.metadata?.cantidad_total || 0;
          valB = b.metadata?.cantidad_total || 0;
          break;
        default:
          return 0;
      }

      if (valA < valB) return ordenDireccion === 'asc' ? -1 : 1;
      if (valA > valB) return ordenDireccion === 'asc' ? 1 : -1;
      return 0;
    });
    return copia;
  }, [labores, ordenPor, ordenDireccion]);

  const borrarLabor = async (labor: Labor) => {
    try {
      await eliminarLabor(labor.id, labor.lote_id, token!);
      toast.success('Labor eliminada');
      if (loteSeleccionadoId) await cargarLabores(loteSeleccionadoId);
      return true;
    } catch {
      toast.error('Error al eliminar');
      return false;
    }
  };

  const exportarPDF = () => {
    const loteActual = lotes.find((l) => l.id === loteSeleccionadoId);
    if (!loteActual) return toast.error('Seleccioná un lote primero');
    if (labores.length === 0) return toast.error('No hay labores para exportar');

    try {
      exportarLaboresPDF({
        labores: laboresOrdenadas,
        lote: loteActual,
        usuario: null,
        desde: filtroDesde,
        hasta: filtroHasta,
      });
      toast.success('PDF generado');
    } catch (err) {
      console.error(err);
      toast.error('Error al generar el PDF');
    }
  };

  return {
    lotes,
    loteSeleccionadoId,
    setLoteSeleccionadoId,
    labores,
    laboresOrdenadas,
    cargando,
    filtroDesde,
    setFiltroDesde,
    filtroHasta,
    setFiltroHasta,
    ordenPor,
    handleOrden,
    columnasVisibles,
    toggleColumna,
    mostrarTodasColumnas,
    restablecerColumnas,
    recargarLabores: () => loteSeleccionadoId && cargarLabores(loteSeleccionadoId),
    borrarLabor,
    exportarPDF,
  };
};
