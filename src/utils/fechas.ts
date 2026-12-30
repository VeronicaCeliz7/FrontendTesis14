// src/utils/fechas.ts
// Responsabilidad única: fechas "de calendario" (YYYY-MM-DD) en la hora local del usuario.
// No usar toISOString() para esto: da la fecha en hora de Greenwich y después de las 21 h
// en Argentina devuelve el día siguiente.

/** Fecha de hoy en hora local, como 'YYYY-MM-DD' (lo que espera un <input type="date">). */
export const hoyLocal = (): string => {
  const d = new Date();
  const anio = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
};

