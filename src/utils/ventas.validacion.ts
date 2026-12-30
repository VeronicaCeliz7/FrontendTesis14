// src/utils/ventas.validacion.ts
// Responsabilidad única: reglas de negocio de una venta, sin React ni backend.
// Devuelve el mensaje de error, o null si está todo bien.
export interface DatosVentaFormulario {
    comprador: string;
    cantidadRollos: number;
    stockDisponible: number;
}

export const validarVenta = ({ comprador, cantidadRollos, stockDisponible }: DatosVentaFormulario): string | null => {
    if (!comprador.trim()) return 'Ingresá el nombre del comprador';
    if (!Number.isFinite(cantidadRollos) || cantidadRollos <= 0) return 'Ingresá una cantidad válida';
    if (cantidadRollos > stockDisponible) return `No hay suficiente stock. Máximo: ${stockDisponible}`;
    return null;
};
