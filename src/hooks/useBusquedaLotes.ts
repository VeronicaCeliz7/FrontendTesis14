// src/hooks/useBusquedaLotes.ts
// Responsabilidad única: filtrar lo que se ve según el texto de búsqueda.
// Si el texto coincide con un campo, selecciona ese campo UNA vez (cuando se escribe);
// si no, filtra lotes por nombre.
// Antes lo volvía a seleccionar cada vez que cambiaba el campo, así que con el texto
// todavía en el buscador no se podía elegir otro campo en el selector.
import { useState, useEffect, useRef } from 'react';
import { Campo } from '../services/campos.service';

export const useBusquedaLotes = (
  searchQuery: string,
  campos: Campo[],
  lotes: any[],
  campoSeleccionado: Campo | null,
  setCampoSeleccionado: (campo: Campo) => void
) => {
  const [filteredLotes, setFilteredLotes] = useState<any[]>([]);
  // El último texto que ya llevó a un campo: no se vuelve a aplicar hasta que cambie
  const textoAplicadoRef = useRef<string | null>(null);

  useEffect(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      textoAplicadoRef.current = null;
      setFilteredLotes(lotes);
      return;
    }

    const campoEncontrado = campos.find((c) => c.nombre?.toLowerCase().includes(query));

    // Texto nuevo que coincide con un campo: llevar a ese campo, una sola vez
    if (campoEncontrado && textoAplicadoRef.current !== query) {
      textoAplicadoRef.current = query;
      if (campoEncontrado.id !== campoSeleccionado?.id) {
        setCampoSeleccionado(campoEncontrado);
        return;
      }
    }

    if (campoEncontrado) {
      // El texto es un nombre de campo: se ven todos los lotes del campo elegido
      setFilteredLotes(lotes);
    } else {
      setFilteredLotes(lotes.filter((l) => l.nombre?.toLowerCase().includes(query)));
    }
  }, [searchQuery, campos, lotes, campoSeleccionado, setCampoSeleccionado]);

  return filteredLotes;
};
