import { ShoppingCart, User, Calendar } from 'lucide-react';
import { formatearPrecio, formatearFechaHora } from '../utils/formatters.js';

/**
 * Componente para mostrar las últimas ventas realizadas
 */
const RecentSales = ({ ventas, loading = false }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                  <div className="h-3 bg-gray-200 rounded w-16"></div>
                </div>
                <div className="h-4 bg-gray-200 rounded w-20"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <ShoppingCart className="w-5 h-5 text-emerald-600" />
          <h3 className="font-semibold text-gray-800">Últimas Ventas</h3>
        </div>
      </div>

      <div className="p-4">
        {ventas.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">
            No hay ventas registradas aún
          </p>
        ) : (
          <div className="space-y-4">
            {ventas.slice(0, 5).map((venta) => (
              <div key={venta.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors duration-150">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      Venta #{venta.id}
                    </p>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Calendar className="w-3 h-3" />
                      <span>{formatearFechaHora(venta.fecha)}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-emerald-600">
                    {formatearPrecio(venta.total)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {venta.productos_count || venta.items?.length || 0} items
                  </p>
                </div>
              </div>
            ))}
            {ventas.length > 5 && (
              <div className="text-center pt-2 border-t border-gray-100 mt-4">
                <button className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                  Ver todas las ventas →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentSales;