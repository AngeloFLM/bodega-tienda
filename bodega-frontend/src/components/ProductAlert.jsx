import { AlertTriangle, Clock, Package } from 'lucide-react';
import { formatearFecha, formatearPrecio, calcularDiasRestantes } from '../utils/formatters.js';

/**
 * Componente para mostrar alertas de productos (vencimiento, stock bajo)
 */
const ProductAlert = ({ productos, tipo = 'vencimiento', loading = false }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="h-10 w-10 bg-gray-200 rounded"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                  <div className="h-3 bg-gray-200 rounded w-20"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const config = {
    vencimiento: {
      title: 'Productos Próximos a Vencer',
      icon: Clock,
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      textColor: 'text-amber-800',
      iconColor: 'text-amber-600'
    },
    stock: {
      title: 'Productos con Stock Bajo',
      icon: Package,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-800',
      iconColor: 'text-red-600'
    }
  };

  const currentConfig = config[tipo];
  const Icon = currentConfig.icon;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full flex flex-col">
      <div className={`p-4 lg:p-5 border-b ${currentConfig.borderColor} ${currentConfig.bgColor} flex-shrink-0`}>
        <div className="flex items-center space-x-3 min-w-0">
          <Icon className={`w-5 h-5 lg:w-6 lg:h-6 ${currentConfig.iconColor} flex-shrink-0`} />
          <h3 className={`font-semibold text-sm lg:text-base ${currentConfig.textColor} truncate flex-1`}>
            {currentConfig.title}
          </h3>
          <span className={`px-3 py-1 text-xs lg:text-sm rounded-full bg-white ${currentConfig.textColor} flex-shrink-0 font-medium min-w-[2rem] text-center`}>
            {productos.length}
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 overflow-hidden">
        {productos.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">
            {tipo === 'vencimiento' 
              ? '¡Excelente! No hay productos próximos a vencer' 
              : '¡Perfecto! Todos los productos tienen stock adecuado'
            }
          </p>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {productos.slice(0, 5).map((producto, index) => (
              <div key={producto.id || producto.lote_id || index} className="flex items-start gap-3 p-3 lg:p-4 hover:bg-gray-50 rounded-lg transition-colors duration-150 border-l-2 border-transparent hover:border-gray-300 min-h-0">
                <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-1 ${
                  tipo === 'vencimiento' 
                    ? (producto.esta_vencido 
                        ? 'bg-red-600' 
                        : producto.dias_restantes <= 3 
                        ? 'bg-red-500' 
                        : 'bg-amber-400')
                    : 'bg-red-400'
                }`}></div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900 truncate text-sm lg:text-base">{producto.nombre}</p>
                  <div className="text-xs lg:text-sm text-gray-500 mt-1">
                    {tipo === 'vencimiento' ? (
                      <div className="space-y-1">
                        <p className={`font-medium ${
                          producto.esta_vencido 
                            ? 'text-red-600' 
                            : producto.estado_vencimiento === 'critico' 
                            ? 'text-red-500'
                            : 'text-amber-600'
                        }`}>
                          {producto.esta_vencido 
                            ? `Vencido hace ${Math.abs(parseInt(producto.dias_restantes))} días`
                            : `Vence: ${producto.fecha_vencimiento_formateada || formatearFecha(producto.fecha_vencimiento)}`
                          }
                        </p>
                        <p className="text-xs">
                          {producto.categoria && `${producto.categoria} • `}
                          Stock: {producto.stock || 0} unidades
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <p>Stock: {producto.stock_total || producto.stock || 0} unidades</p>
                        {producto.categoria && (
                          <p className="text-xs">{producto.categoria}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <p className="text-sm lg:text-base font-medium text-gray-900 whitespace-nowrap">
                    {formatearPrecio(producto.precio || 0)}
                  </p>
                  {tipo === 'vencimiento' && (
                    <p className={`text-xs font-medium mt-1 ${
                      producto.esta_vencido
                        ? 'text-red-700 bg-red-100 px-2 py-1 rounded-full'
                        : producto.estado_vencimiento === 'critico'
                        ? 'text-red-600' 
                        : producto.estado_vencimiento === 'advertencia'
                        ? 'text-amber-600'
                        : 'text-yellow-600'
                    }`}>
                      {producto.esta_vencido
                        ? 'VENCIDO'
                        : producto.dias_restantes !== undefined 
                        ? `${parseInt(producto.dias_restantes)} días`
                        : `${calcularDiasRestantes(producto.fecha_vencimiento)} días`
                      }
                    </p>
                  )}
                </div>
              </div>
            ))}
            {productos.length > 5 && (
              <div className="text-center pt-2 border-t border-gray-100">
                <span className="text-sm text-gray-500">
                  y {productos.length - 5} producto(s) más...
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductAlert;