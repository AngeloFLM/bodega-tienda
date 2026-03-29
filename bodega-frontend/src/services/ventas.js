import api from './api.js';

/**
 * Servicios para Ventas
 */
export const ventasService = {
  /**
   * Obtiene todas las ventas con paginación
   */
  async getVentas(page = 1) {
    try {
      const response = await api.get('/ventas', { params: { page } });
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener las ventas');
    }
  },

  /**
   * Obtiene una venta específica por ID
   */
  async getVenta(id) {
    try {
      const response = await api.get(`/ventas/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener la venta');
    }
  },

  /**
   * Crea una nueva venta
   */
  async crearVenta(venta) {
    try {
      const response = await api.post('/ventas', venta);
      return response.data;
    } catch (error) {
      throw new Error('Error al crear la venta');
    }
  },

  /**
   * Elimina una venta
   */
  async eliminarVenta(id) {
    try {
      const response = await api.delete(`/ventas/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al eliminar la venta');
    }
  },

  /**
   * Obtiene las últimas ventas para el dashboard
   */
  async getUltimasVentas(limit = 5) {
    try {
      const response = await api.get('/ventas', { 
        params: { 
          limit, 
          sort: 'fecha',
          order: 'desc'
        } 
      });
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener las últimas ventas');
    }
  }
};