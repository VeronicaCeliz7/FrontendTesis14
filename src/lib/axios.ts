// src/lib/axios.ts
import axios from 'axios';

// Clave donde se guarda la empresa activa (la misma que usa AuthContext y el otro cliente)
export const EMPRESA_ACTIVA_KEY = 'empresa_activa_id';

const api = axios.create({
    baseURL: import.meta.env.PROD
        ? 'https://backendtesis7.onrender.com/api/internal'
        : 'http://localhost:3000/api/internal',
    withCredentials: true, // permite enviar y recibir cookies
});

// Interceptor: token, empresa activa y FormData
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        const empresaId = localStorage.getItem(EMPRESA_ACTIVA_KEY);
        if (empresaId) {
            config.headers['X-Empresa-Id'] = empresaId;
        }

        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Si el backend dice que no hay acceso a esa empresa, se borra la guardada
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error?.response?.status === 403 &&
            error.response.data?.error === 'No tenés acceso a esa empresa'
        ) {
            localStorage.removeItem(EMPRESA_ACTIVA_KEY);
        }
        return Promise.reject(error);
    }
);

export default api;
