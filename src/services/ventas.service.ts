// src/services/ventas.service.ts
// Habla con el backend de ventas. El token y la empresa (X-Empresa-Id) los pone
// el interceptor de api.ts en cada pedido, así que acá no se pasan a mano.
import api from './api';

export interface CrearVentaData {
    lote_id: number;
    fecha: string;
    comprador: string;
    tipo_venta: 'por_unidad' | 'por_peso';
    calidad_vendida: 'Excelente' | 'Media';
    cantidad_rollos: number;
    cantidad_kg?: number;
    costo_total?: number;
    pagado?: boolean;
    notas?: string;
}

// Nota: el parámetro _token quedó solo para no romper a quien todavía lo pasa.
// No se usa. Cuando ningún archivo lo pase, se puede borrar.

// Obtener stock de un lote
export const obtenerStock = async (lote_id: number, _token?: string) => {
    const response = await api.get(`/internal/ventas/stock/${lote_id}`);
    return response.data;
};

// Listar ventas de un lote
export const listarVentas = async (lote_id: number, _token?: string) => {
    const response = await api.get(`/internal/ventas/${lote_id}`);
    return response.data;
};

// Crear venta
export const crearVenta = async (data: CrearVentaData, _token?: string) => {
    const response = await api.post('/internal/ventas', data);
    return response.data;
};

// Eliminar venta
export const eliminarVenta = async (id: number, lote_id: number, _token?: string) => {
    const response = await api.delete(`/internal/ventas/${id}`, {
        data: { lote_id },
    });
    return response.data;
};
