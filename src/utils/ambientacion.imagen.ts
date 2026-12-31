// src/utils/ambientacion.imagen.ts
// Responsabilidad única: convertir las zonas (un byte por píxel) en una imagen de colores.
// Los píxeles fuera del lote quedan transparentes.
import { Ambientacion, COLORES_ZONAS } from '../types/Ambientacion';

const hexARgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export function imagenDeZonas(a: Ambientacion): string {
  const bytes = Uint8Array.from(atob(a.clases_base64), (c) => c.charCodeAt(0));
  const canvas = document.createElement('canvas');
  canvas.width = a.ancho;
  canvas.height = a.alto;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('El navegador no puede dibujar la ambientación');

  const img = ctx.createImageData(a.ancho, a.alto);
  for (let i = 0; i < bytes.length; i++) {
    const zona = bytes[i];
    if (!zona) continue; // transparente
    const [r, g, b] = hexARgb(COLORES_ZONAS[zona]);
    img.data[i * 4] = r;
    img.data[i * 4 + 1] = g;
    img.data[i * 4 + 2] = b;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}
