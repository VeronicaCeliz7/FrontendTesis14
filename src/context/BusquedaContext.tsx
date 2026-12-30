// src/context/BusquedaContext.tsx
// Responsabilidad única: compartir el texto del buscador del encabezado
// con la pantalla que esté abierta, sin pasar props por las rutas.
import { createContext, useContext, useState, ReactNode } from 'react';

interface BusquedaContextType {
  texto: string;
  setTexto: (texto: string) => void;
}

// Valor por defecto: si una pantalla se usa fuera del Layout, no rompe (busca vacío).
const BusquedaContext = createContext<BusquedaContextType>({
  texto: '',
  setTexto: () => {},
});

export const BusquedaProvider = ({ children }: { children: ReactNode }) => {
  const [texto, setTexto] = useState('');
  return (
    <BusquedaContext.Provider value={{ texto, setTexto }}>
      {children}
    </BusquedaContext.Provider>
  );
};

// En cualquier pantalla: const { texto } = useBusqueda();
export const useBusqueda = () => useContext(BusquedaContext);
