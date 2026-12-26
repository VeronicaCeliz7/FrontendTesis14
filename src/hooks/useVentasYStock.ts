import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { listarLotes } from '../services/lotes.service';
import { obtenerStock, listarVentas, eliminarVenta } from '../services/ventas.service';
import { LoteSimple, Stock, Venta } from '../types/Venta';
import toast from 'react-hot-toast';

export const useVentasYStock = () => {
  const { token } = useAuth();
  const [lotes, setLotes] = useState<LoteSimple[]>([]);
  const [loteSeleccionadoId, setLoteSeleccionadoId] = useState<number | null>(null);
  const [stock, setStock] = useState<Stock | null>(null);
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [cargando, setCargando] = useState(true);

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

  const cargarDatosLote = useCallback(
    async (loteId: number) => {
      setCargando(true);
      try {
        const [stockData, ventasData] = await Promise.all([
          obtenerStock(loteId, token!),
          listarVentas(loteId, token!),
        ]);
        setStock(stockData);
        setVentas(ventasData);
      } catch {
        toast.error('Error al cargar datos del lote');
      } finally {
        setCargando(false);
      }
    },
    [token]
  );

  useEffect(() => {
    cargarLotes();
  }, [cargarLotes]);

  useEffect(() => {
    if (loteSeleccionadoId) cargarDatosLote(loteSeleccionadoId);
  }, [loteSeleccionadoId, cargarDatosLote]);

  const borrarVenta = async (ventaId: number) => {
    if (!loteSeleccionadoId) return false;
    try {
      await eliminarVenta(ventaId, loteSeleccionadoId, token!);
      toast.success('Venta eliminada');
      await cargarDatosLote(loteSeleccionadoId);
      return true;
    } catch {
      toast.error('Error al eliminar');
      return false;
    }
  };

  const loteActual = lotes.find((l) => l.id === loteSeleccionadoId) || null;

  return {
    lotes,
    loteSeleccionadoId,
    setLoteSeleccionadoId,
    loteActual,
    stock,
    ventas,
    cargando,
    recargarDatos: () => loteSeleccionadoId && cargarDatosLote(loteSeleccionadoId),
    borrarVenta,
  };
};
