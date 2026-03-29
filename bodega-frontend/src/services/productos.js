import api from './api.js';

/**
 * Servicios para Productos
 */
export const productosService = {
  /**
   * Obtiene todos los productos con paginación, búsqueda y filtros
   */
  async getProductos(page = 1, search = '', filtros = {}) {
    try {
      const params = { page };
      
      // Si hay búsqueda o filtros, usar el endpoint de search
      if (search && search.trim()) {
        params.q = search.trim();
      }

      // Agregar filtros si existen
      if (filtros.categoria && filtros.categoria !== '') {
        params.categoria_id = filtros.categoria;
      }
      
      if (filtros.proveedor && filtros.proveedor !== '') {
        params.proveedor_id = filtros.proveedor;
      }
      
      if (filtros.vencimiento && filtros.vencimiento !== '') {
        params.vencimiento = filtros.vencimiento;
      }
      
      if (filtros.stock && filtros.stock !== '') {
        params.stock = filtros.stock;
      }

      // Usar search si hay búsqueda o filtros, de lo contrario usar index normal
      const endpoint = (search || Object.keys(filtros).some(key => filtros[key])) 
        ? '/productos/search' 
        : '/productos';
      
      const response = await api.get(endpoint, { params });
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener los productos');
    }
  },

  /**
   * Obtiene un producto específico por ID
   */
  async getProducto(id) {
    try {
      const response = await api.get(`/productos/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener el producto');
    }
  },

  /**
   * Crea un nuevo producto
   */
  async crearProducto(producto) {
    try {
      const response = await api.post('/productos', producto);
      return response.data;
    } catch (error) {
      throw new Error('Error al crear el producto');
    }
  },

  /**
   * Actualiza un producto existente
   */
  async actualizarProducto(id, producto) {
    try {
      const response = await api.put(`/productos/${id}`, producto);
      return response.data;
    } catch (error) {
      throw new Error('Error al actualizar el producto');
    }
  },

  async actualizarPrecioRapido(id, payload) {
    try {
      const response = await api.put(`/productos/${id}`, payload);
      return response.data;
    } catch (error) {
      throw new Error('Error al actualizar el precio del producto');
    }
  },

  /**
   * Elimina un producto
   */
  async eliminarProducto(id) {
    try {
      const response = await api.delete(`/productos/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al eliminar el producto');
    }
  },

  /**
   * Busca productos
   */
  async buscarProductos(query) {
    try {
      const response = await api.get('/productos/search', {
        params: { q: query }
      });
      return response.data;
    } catch (error) {
      throw new Error('Error al buscar productos');
    }
  },

  async buscarProductosRapido(query = '') {
    try {
      const response = await api.get('/productos/search', {
        params: {
          q: query,
          all: true,
        }
      });

      return response.data || [];
    } catch (error) {
      throw new Error('Error al obtener productos para búsqueda rápida');
    }
  },

  async getHistorialPrecios(id) {
    try {
      const response = await api.get(`/productos/${id}/historial-precios`);
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener historial de precios');
    }
  }
};