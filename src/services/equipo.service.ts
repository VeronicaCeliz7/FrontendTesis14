// src/services/equipo.service.ts
// Habla con el backend de equipo. El token y X-Empresa-Id los pone el interceptor de api.ts.
// Solo el dueño puede usar estas rutas; el backend lo controla igual.
import api from './api';
import { Equipo } from '../types/Equipo';
import { RolEmpresa } from '../context/AuthContext';

export const obtenerEquipo = async (): Promise<Equipo> => {
  const response = await api.get('/internal/equipo');
  return response.data.data;
};

// Si el mail ya tiene cuenta, el backend lo suma directo (tipo 'agregado');
// si no, deja una invitación pendiente (tipo 'invitado').
export const invitarMiembro = async (
  email: string,
  rol: RolEmpresa
): Promise<{ tipo: 'agregado' | 'invitado' }> => {
  const response = await api.post('/internal/equipo/invitaciones', { email, rol });
  return response.data.data;
};

export const cancelarInvitacion = async (invitacionId: number): Promise<void> => {
  await api.delete(`/internal/equipo/invitaciones/${invitacionId}`);
};

export const actualizarMiembro = async (
  usuarioId: number,
  cambios: { rol?: RolEmpresa; activo?: boolean }
): Promise<void> => {
  await api.patch(`/internal/equipo/miembros/${usuarioId}`, cambios);
};
