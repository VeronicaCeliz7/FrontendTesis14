// src/types/NdviImagen.ts
// Datos de la última imagen NDVI de un lote, que el backend manda en los headers.
export interface MetadataImagenLote {
  loteId: number;
  loteNombre: string;
  fecha: string;
  fuente: string;               // 'copernicus' | 'gee_radar'
  cortePosterior: string | null; // corte registrado después de la imagen
}

