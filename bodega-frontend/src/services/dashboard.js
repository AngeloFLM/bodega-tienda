import api from './api.js';

/**
 * Servicios para el Dashboard
 */
export const dashboardService = {
  /**
   * Obtiene el resumen general del dashboard
   */
  async getResumen() {
    try {
      const response = await api.get('/dashboard/resumen');
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener el resumen del dashboard');
    }
  },

  /**
   * Obtiene estadísticas de ventas
   */
  async getEstadisticasVentas() {
    try {
      const response = await api.get('/ventas/estadisticas');
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener estadísticas de ventas');
    }
  },

  /**
   * Obtiene productos próximos a vencer
   */
  async getProductosProximosVencer() {
    try {
      const response = await api.get('/productos/expiring');
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener productos próximos a vencer');
    }
  },

  /**
   * Obtiene productos con stock bajo
   */
  async getProductosStockBajo() {
    try {
      const response = await api.get('/productos/low-stock');
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener productos con stock bajo');
    }
  }
};