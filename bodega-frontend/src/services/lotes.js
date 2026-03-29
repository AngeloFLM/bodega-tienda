import api from './api.js';

/**
 * Servicios para Lotes
 */
export const lotesService = {
  /**
   * Obtiene todos los lotes
   */
  async getLotes(page = 1) {
    try {
      const response = await api.get('/lotes', { params: { page } });
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener los lotes');
    }
  },

  /**
   * Obtiene un lote específico por ID
   */
  async getLote(id) {
    try {
      const response = await api.get(`/lotes/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener el lote');
    }
  },

  /**
   * Crea un nuevo lote
   */
  async crearLote(lote) {
    try {
      const response = await api.post('/lotes', lote);
      return response.data;
    } catch (error) {
      throw new Error('Error al crear el lote');
    }
  },

  /**
   * Actualiza un lote existente
   */
  async actualizarLote(id, lote) {
    try {
      const response = await api.put(`/lotes/${id}`, lote);
      return response.data;
    } catch (error) {
      throw new Error('Error al actualizar el lote');
    }
  },

  /**
   * Elimina un lote
   */
  async eliminarLote(id) {
    try {
      const response = await api.delete(`/lotes/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al eliminar el lote');
    }
  }
};