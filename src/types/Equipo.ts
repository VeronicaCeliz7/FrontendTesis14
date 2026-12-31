// src/types/Equipo.ts
// Tipos del equipo de una empresa. Mismos nombres que devuelve el backend (GET /internal/equipo).
import { RolEmpresa } from '../context/AuthContext';

export interface MiembroEquipo {
  usuario_id: number;
  nombre: string;
  email: string;
  rol: RolEmpresa;
  activo: boolean;
  created_at: string;
}

export interface InvitacionPendiente {
  id: number;
  email: string;
  rol: RolEmpresa;
  created_at: string;
}

export interface Equipo {
  miembros: MiembroEquipo[];
  invitaciones: InvitacionPendiente[];
}

// Cómo se muestra cada rol en pantalla, de mayor a menor
export const ROLES_EQUIPO: { valor: RolEmpresa; etiqueta: string; descripcion: string }[] = [
  { valor: 'dueno', etiqueta: 'Dueño', descripcion: 'Todo, incluido el equipo' },
  { valor: 'encargado', etiqueta: 'Encargado', descripcion: 'Campos, lotes, labores y ventas' },
  { valor: 'operario', etiqueta: 'Operario', descripcion: 'Ve todo y carga labores' },
  { valor: 'lectura', etiqueta: 'Lectura', descripcion: 'Solo mira' },
];

export const etiquetaRol = (rol: RolEmpresa) =>
  ROLES_EQUIPO.find((r) => r.valor === rol)?.etiqueta ?? rol;
