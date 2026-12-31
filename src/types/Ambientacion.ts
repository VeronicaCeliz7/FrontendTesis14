// src/types/Ambientacion.ts
// Lo que devuelve GET /internal/ambientacion/:loteId
export interface ZonaAmbientacion {
  zona: number;            // 1 = rinde peor ... 5 = rinde mejor
  hectareas: number;
  porcentaje: number;
  ndvi_medio: number | null;
  puntaje_medio: number | null;
}

export interface Ambientacion {
  id: number;
  metodo: string;
  desde: string;
  hasta: string;
  escenas_usadas: string[];
  ancho: number;
  alto: number;
  bbox: [number, number, number, number]; // [oeste, sur, este, norte]
  clases_base64: string;                   // 1 byte por píxel, fila por fila de norte a sur
  resumen: {
    zonas: ZonaAmbientacion[];
    hectareas_con_dato: number;
    escenas_usadas: number;
    escenas_descartadas: number;
  };
  generada_en: string;
}

// Colores de las zonas, de peor a mejor
export const COLORES_ZONAS: Record<number, string> = {
  1: '#d73027',
  2: '#fc8d59',
  3: '#fee08b',
  4: '#91cf60',
  5: '#1a9850',
};
