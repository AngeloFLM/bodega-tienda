/**
 * Constantes globales del sistema de bodega
 */

// URLs y configuración de la API
export const API_CONFIG = {
  BASE_URL: 'http://127.0.0.1:8000/api',
  TIMEOUT: 10000,
};

// Colores del sistema (compatibles con Tailwind CSS)
export const COLORS = {
  primary: '#059669',      // Verde Almacén
  secondary: '#0891b2',    // Azul Gestión  
  warning: '#d97706',      // Naranja Alerta
  danger: '#dc2626',       // Rojo Crítico
  success: '#16a34a',      // Verde Éxito
  neutral: '#6b7280',      // Gris Neutro
  light: '#f9fafb',        // Fondo claro
  dark: '#111827',         // Texto oscuro
};

// Estados de stock
export const STOCK_ESTADOS = {
  SIN_STOCK: 'sin_stock',
  STOCK_BAJO: 'stock_bajo',
  STOCK_NORMAL: 'stock_normal',
  STOCK_ALTO: 'stock_alto',
};

// Estados de vencimiento
export const VENCIMIENTO_ESTADOS = {
  VENCIDO: 'vencido',
  PROXIMO_VENCER: 'proximo_vencer',
  VIGENTE: 'vigente',
};

// Límites por defecto
export const LIMITES = {
  STOCK_MINIMO: 10,
  DIAS_VENCIMIENTO_ALERTA: 7,
  PRODUCTOS_POR_PAGINA: 15,
  RESULTADOS_BUSQUEDA: 50,
};

// Rutas de navegación
export const RUTAS = {
  DASHBOARD: '/',
  PRODUCTOS: '/productos',
  CATEGORIAS: '/categorias',
  PROVEEDORES: '/proveedores',
  LOTES: '/lotes',
  VENTAS: '/ventas',
  NUEVA_VENTA: '/ventas/nueva',
};

// Mensajes comunes
export const MENSAJES = {
  ERROR_CONEXION: 'Error de conexión con el servidor',
  ERROR_GENERICO: 'Ha ocurrido un error inesperado',
  EXITO_CREAR: 'Registro creado exitosamente',
  EXITO_ACTUALIZAR: 'Registro actualizado exitosamente',
  EXITO_ELIMINAR: 'Registro eliminado exitosamente',
  CONFIRMACION_ELIMINAR: '¿Estás seguro de que deseas eliminar este registro?',
  CAMPOS_REQUERIDOS: 'Por favor completa todos los campos requeridos',
};