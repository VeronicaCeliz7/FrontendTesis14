// src/services/ambientacion.service.ts
// Habla con el backend de ambientación. Token y X-Empresa-Id los pone el interceptor de api.ts.
import api from './api';
import { Ambientacion } from '../types/Ambientacion';

// Devuelve null si el lote todavía no tiene ambientación generada.
export const obtenerAmbientacion = async (loteId: number): Promise<Ambientacion | null> => {
  const response = await api.get(`/internal/ambientacion/${loteId}`);
  return response.data.data;
};

// Encargado o más. Vuelve a calcularla con las imágenes guardadas.
export const generarAmbientacion = async (loteId: number): Promise<Ambientacion> => {
  const response = await api.post(`/internal/ambientacion/${loteId}/generar`);
  return response.data.data;
};
