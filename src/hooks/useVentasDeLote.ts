// src/hooks/useVentasDeLote.ts
// Responsabilidad única: el stock y las ventas de UN lote, y borrar una venta.
// No sabe de token ni de permisos: el token lo pone api.ts y los permisos la fachada.
import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { obtenerStock, listarVentas, eliminarVenta } from '../services/ventas.service';
import { Stock, Venta } from '../types/Venta';
import { useMountedRef } from './useMountedRef';

export const useVentasDeLote = (loteId: number | null) => {
  const [stock, setStock] = useState<Stock | null>(null);
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [cargando, setCargando] = useState(true);
  const mountedRef = useMountedRef();
  // Evita que la respuesta de un lote anterior pise la del lote actual
  const pedidoRef = useRef(0);

  const recargar = useCallback(async () => {
    if (!loteId) return;
    const pedido = ++pedidoRef.current;
    setCargando(true);
    try {
      const [stockData, ventasData] = await Promise.all([
        obtenerStock(loteId),
        listarVentas(loteId),
      ]);
      if (!mountedRef.current || pedido !== pedidoRef.current) return;
      setStock(stockData);
      setVentas(ventasData);
    } catch {
      toast.error('Error al cargar datos del lote');
    } finally {
      if (mountedRef.current && pedido === pedidoRef.current) setCargando(false);
    }
  }, [loteId, mountedRef]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  const borrarVenta = async (ventaId: number): Promise<boolean> => {
    if (!loteId) return false;
    try {
      await eliminarVenta(ventaId, loteId);
      toast.success('Venta eliminada');
      await recargar();
      return true;
    } catch (error: any) {
      toast.error(error?.response?.data?.error || 'Error al eliminar');
      return false;
    }
  };

  return { stock, ventas, cargando, recargar, borrarVenta };
};

