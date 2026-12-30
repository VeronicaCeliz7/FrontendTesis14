import axios from 'axios';

// Clave donde se guarda la empresa activa (la usa también AuthContext)
export const EMPRESA_ACTIVA_KEY = 'empresa_activa_id';

const api = axios.create({
  baseURL: import.meta.env.PROD
    ? 'https://backendtesis7.onrender.com/api'
    : 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: agrega el token y la empresa activa a todas las peticiones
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

    return config;
  },
  (error) => Promise.reject(error)
);

// Si el backend dice que no hay acceso a esa empresa (por ejemplo, te sacaron),
// se borra la empresa guardada para que el próximo pedido use la primera disponible.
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
