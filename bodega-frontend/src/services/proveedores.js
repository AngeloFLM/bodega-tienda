import api from './api.js';

/**
 * Servicios para Proveedores
 */
export const proveedoresService = {
  /**
   * Obtiene todos los proveedores
   */
  async getProveedores() {
    try {
      const response = await api.get('/proveedores');
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener los proveedores');
    }
  },

  /**
   * Obtiene un proveedor específico por ID
   */
  async getProveedor(id) {
    try {
      const response = await api.get(`/proveedores/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener el proveedor');
    }
  },

  /**
   * Crea un nuevo proveedor
   */
  async crearProveedor(proveedor) {
    try {
      const response = await api.post('/proveedores', proveedor);
      return response.data;
    } catch (error) {
      throw new Error('Error al crear el proveedor');
    }
  },

  /**
   * Actualiza un proveedor existente
   */
  async actualizarProveedor(id, proveedor) {
    try {
      const response = await api.put(`/proveedores/${id}`, proveedor);
      return response.data;
    } catch (error) {
      throw new Error('Error al actualizar el proveedor');
    }
  },

  /**
   * Elimina un proveedor
   */
  async eliminarProveedor(id) {
    try {
      const response = await api.delete(`/proveedores/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al eliminar el proveedor');
    }
  }
};