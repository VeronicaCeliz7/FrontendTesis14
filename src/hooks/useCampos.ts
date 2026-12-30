// src/hooks/useCampos.ts
// Responsabilidad única: la lista de campos, cuál está seleccionado y crear un campo.
import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { listarCampos, crearCampo, Campo } from '../services/campos.service';
import { useMountedRef } from './useMountedRef';

export const useCampos = () => {
  const [campos, setCampos] = useState<Campo[]>([]);
  const [campoSeleccionado, setCampoSeleccionado] = useState<Campo | null>(null);
  const [cargandoCampos, setCargandoCampos] = useState(true);
  const mountedRef = useMountedRef();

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
  }, [mountedRef]);

  useEffect(() => {
    cargarCampos();
  }, [cargarCampos]);

  const agregarCampo = async (nombre: string): Promise<boolean> => {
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
    } catch (error: any) {
      console.error('Error creando campo:', error);
      toast.error(error?.response?.data?.error || 'Error al crear el campo');
      return false;
    }
  };

  return {
    campos,
    campoSeleccionado,
    setCampoSeleccionado,
    cargandoCampos,
    agregarCampo,
  };
};
