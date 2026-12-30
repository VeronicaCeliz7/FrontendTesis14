// src/hooks/useBusquedaLotes.ts
// Responsabilidad única: filtrar lo que se ve según el texto de búsqueda.
// Si el texto coincide con un campo, selecciona ese campo; si no, filtra lotes por nombre.
import { useState, useEffect } from 'react';
import { Campo } from '../services/campos.service';

export const useBusquedaLotes = (
  searchQuery: string,
  campos: Campo[],
  lotes: any[],
  campoSeleccionado: Campo | null,
  setCampoSeleccionado: (campo: Campo) => void
) => {
  const [filteredLotes, setFilteredLotes] = useState<any[]>([]);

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
  }, [searchQuery, campos, lotes, campoSeleccionado, setCampoSeleccionado]);

  return filteredLotes;
};
