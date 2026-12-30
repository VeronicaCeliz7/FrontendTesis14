// src/hooks/useAutoRecoleccion.ts
// Responsabilidad única: al cambiar de campo, pedirle al backend que verifique
// si hay imágenes satelitales nuevas, y avisar cuando termina.
import { useEffect } from 'react';
import api from '../lib/axios';
import { Campo } from '../services/campos.service';
import { useMountedRef } from './useMountedRef';

export const useAutoRecoleccion = (campo: Campo | null, alTerminar: () => void) => {
  const mountedRef = useMountedRef();

  useEffect(() => {
    if (!campo) return;
    api
      .get('/mediciones/verificar-recoleccion')
      .then(() => {
        if (mountedRef.current) alTerminar();
      })
      .catch((err) => {
        console.error('❌ [AUTO-TRIGGER] Error:', err);
      });
  }, [campo, alTerminar, mountedRef]);
};
