// src/services/ndviImagen.service.ts
// Responsabilidad única: pedir al backend la imagen NDVI (PNG) de un lote con sus datos.
import api from '../lib/axios';

export interface ImagenNDVILote {
  blob: Blob;
  fecha: string;
  fuente: string;
  cortePosterior: string | null;
}

export const obtenerImagenNDVILote = async (loteId: number): Promise<ImagenNDVILote> => {
  const resp = await api.get(`/ndvi/lote/${loteId}`, {
    params: { t: Date.now() }, // evita la caché del navegador
    responseType: 'blob',
  });
  return {
    blob: resp.data,
    fecha: String(resp.headers['x-imagen-fecha'] || ''),
    fuente: String(resp.headers['x-imagen-fuente'] || 'copernicus'),
    cortePosterior: resp.headers['x-corte-posterior'] ? String(resp.headers['x-corte-posterior']) : null,
  };
};
