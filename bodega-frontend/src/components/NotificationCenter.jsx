import { useState, useEffect, useRef } from 'react';
import { Bell, X, AlertTriangle, Clock, Package, CheckCircle } from 'lucide-react';
import { dashboardService } from '../services/dashboard.js';
import { formatearFecha, calcularDiasRestantes } from '../utils/formatters.js';

/**
 * Sistema de notificaciones para alertas de vencimiento y stock
 */
const NotificationCenter = () => {
  const [notificaciones, setNotificaciones] = useState([]);
  const [mostrar, setMostrar] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    cargarNotificaciones();
    // Actualizar notificaciones cada 5 minutos
    const interval = setInterval(cargarNotificaciones, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Cerrar notificaciones al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setMostrar(false);
      }
    };

    const handleEscKey = (event) => {
      if (event.key === 'Escape') {
        setMostrar(false);
      }
    };

    if (mostrar) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [mostrar]);

  const cargarNotificaciones = async () => {
    try {
      setLoading(true);
      
      const [productosVencimiento, productosStock] = await Promise.all([
        dashboardService.getProductosProximosVencer().catch(() => []),
        dashboardService.getProductosStockBajo().catch(() => [])
      ]);

      const notificacionesVencimiento = (productosVencimiento?.data || productosVencimiento || []).map(producto => ({
        id: `venc-${producto.id}`,
        tipo: 'vencimiento',
        producto: producto.nombre,
        mensaje: `Vence en ${calcularDiasRestantes(producto.fecha_vencimiento)} días`,
        fecha: producto.fecha_vencimiento,
        prioridad: calcularDiasRestantes(producto.fecha_vencimiento) <= 3 ? 'alta' : 'media',
        timestamp: new Date().toISOString()
      }));

      const notificacionesStock = (productosStock?.data || productosStock || []).map(producto => ({
        id: `stock-${producto.id}`,
        tipo: 'stock',
        producto: producto.nombre,
        mensaje: `Stock bajo: ${producto.stock} unidades`,
        stock: producto.stock,
        prioridad: producto.stock === 0 ? 'alta' : 'media',
        timestamp: new Date().toISOString()
      }));

      setNotificaciones([...notificacionesVencimiento, ...notificacionesStock]);

    } catch (err) {
      console.error('Error cargando notificaciones:', err);
    } finally {
      setLoading(false);
    }
  };

  const marcarComoLeida = (id) => {
    setNotificaciones(prev => prev.filter(n => n.id !== id));
  };

  const limpiarTodas = () => {
    setNotificaciones([]);
  };

  const getIconoPorTipo = (tipo) => {
    switch (tipo) {
      case 'vencimiento':
        return <Clock className="w-5 h-5 text-amber-600" />;
      case 'stock':
        return <Package className="w-5 h-5 text-red-600" />;
      default:
        return <Bell className="w-5 h-5 text-blue-600" />;
    }
  };

  const getColorPorPrioridad = (prioridad) => {
    switch (prioridad) {
      case 'alta':
        return 'border-l-red-500 bg-red-50';
      case 'media':
        return 'border-l-amber-500 bg-amber-50';
      default:
        return 'border-l-blue-500 bg-blue-50';
    }
  };

  const notificacionesNoLeidas = notificaciones.length;

  return (
    <div className="relative" ref={containerRef}>
      {/* Botón de notificaciones */}
      <button
        onClick={() => setMostrar(!mostrar)}
        className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
      >
        <Bell className="w-6 h-6 text-gray-600" />
        {notificacionesNoLeidas > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {notificacionesNoLeidas > 99 ? '99+' : notificacionesNoLeidas}
          </span>
        )}
      </button>

      {/* Panel de notificaciones */}
      {mostrar && (
        <div className="absolute right-0 top-12 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">
                Notificaciones ({notificacionesNoLeidas})
              </h3>
              <div className="flex items-center space-x-2">
                {notificacionesNoLeidas > 0 && (
                  <button
                    onClick={limpiarTodas}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Limpiar todas
                  </button>
                )}
                <button
                  onClick={() => setMostrar(false)}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Lista de notificaciones */}
          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600"></div>
              </div>
            ) : notificaciones.length === 0 ? (
              <div className="p-8 text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">¡Todo está bien!</p>
                <p className="text-sm text-gray-400">No hay alertas en este momento</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notificaciones.map((notificacion) => (
                  <div
                    key={notificacion.id}
                    className={`p-4 hover:bg-gray-50 border-l-4 ${getColorPorPrioridad(notificacion.prioridad)}`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-1">
                        {getIconoPorTipo(notificacion.tipo)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900">
                          {notificacion.producto}
                        </p>
                        <p className="text-sm text-gray-600">
                          {notificacion.mensaje}
                        </p>
                        {notificacion.fecha && (
                          <p className="text-xs text-gray-400 mt-1">
                            Fecha: {formatearFecha(notificacion.fecha)}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => marcarComoLeida(notificacion.id)}
                        className="flex-shrink-0 p-1 hover:bg-gray-200 rounded"
                      >
                        <X className="w-4 h-4 text-gray-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {notificaciones.length > 0 && (
            <div className="p-3 border-t border-gray-200 bg-gray-50">
              <button
                onClick={cargarNotificaciones}
                disabled={loading}
                className="w-full text-sm text-emerald-600 hover:text-emerald-700 font-medium"
              >
                {loading ? 'Actualizando...' : 'Actualizar notificaciones'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;