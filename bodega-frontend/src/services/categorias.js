import api from './api.js';

/**
 * Servicios para Categorías
 */
export const categoriasService = {
  /**
   * Obtiene todas las categorías
   */
  async getCategorias() {
    try {
      const response = await api.get('/categorias');
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener las categorías');
    }
  },

  /**
   * Obtiene una categoría específica por ID
   */
  async getCategoria(id) {
    try {
      const response = await api.get(`/categorias/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener la categoría');
    }
  },

  /**
   * Crea una nueva categoría
   */
  async crearCategoria(categoria) {
    try {
      const response = await api.post('/categorias', categoria);
      return response.data;
    } catch (error) {
      throw new Error('Error al crear la categoría');
    }
  },

  /**
   * Actualiza una categoría existente
   */
  async actualizarCategoria(id, categoria) {
    try {
      const response = await api.put(`/categorias/${id}`, categoria);
      return response.data;
    } catch (error) {
      throw new Error('Error al actualizar la categoría');
    }
  },

  /**
   * Elimina una categoría
   */
  async eliminarCategoria(id) {
    try {
      const response = await api.delete(`/categorias/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al eliminar la categoría');
    }
  }
};