import { useState, useEffect } from 'react';
import { 
  Package, 
  ShoppingCart, 
  AlertTriangle, 
  TrendingUp, 
  DollarSign,
  Users,
  Tag,
  RefreshCw,
  Calendar,
  Clock,
  BarChart3,
  TrendingDown,
  Eye,
  AlertCircle
} from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import ProductAlert from '../components/ProductAlert.jsx';
import RecentSales from '../components/RecentSales.jsx';
import { dashboardService } from '../services/dashboard.js';
import { ventasService } from '../services/ventas.js';
import { formatearPrecio, formatearFecha } from '../utils/formatters.js';

/**
 * Página Dashboard - Pantalla principal del sistema conectada a la API real
 */
const Dashboard = () => {
  // Estados para los datos del dashboard
  const [resumen, setResumen] = useState(null);
  const [productosVencimiento, setProductosVencimiento] = useState([]);
  const [productosStockBajo, setProductosStockBajo] = useState([]);
  const [ultimasVentas, setUltimasVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cargar datos al montar el componente
  useEffect(() => {
    cargarDatosDashboard();
  }, []);

  const cargarDatosDashboard = async () => {
    try {
      setLoading(true);
      setError(null);

      // Cargar datos en paralelo para mejor rendimiento
      const [
        resumenData,
        vencimientoData,
        stockData,
        ventasData
      ] = await Promise.all([
        dashboardService.getResumen().catch(() => null),
        dashboardService.getProductosProximosVencer().catch(() => []),
        dashboardService.getProductosStockBajo().catch(() => []),
        ventasService.getUltimasVentas(5).catch(() => [])
      ]);

      setResumen(resumenData);
      setProductosVencimiento(vencimientoData?.data || vencimientoData || []);
      setProductosStockBajo(stockData?.data || stockData || []);
      setUltimasVentas(ventasData?.data || ventasData || []);

    } catch (err) {
      console.error('Error al cargar datos del dashboard:', err);
      setError('No se pudieron cargar los datos del dashboard. Verifique que el servidor esté funcionando.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Mejorado */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600">Resumen general del sistema de bodega</p>
          {resumen?.fecha_actualizacion && (
            <p className="text-sm text-gray-500 flex items-center mt-1">
              <Clock className="w-4 h-4 mr-1" />
              Última actualización: {formatearFecha(resumen.fecha_actualizacion)}
            </p>
          )}
        </div>
        <button 
          onClick={cargarDatosDashboard}
          disabled={loading}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center space-x-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center space-x-2">
          <AlertCircle className="w-5 h-5" />
          <p>{error}</p>
        </div>
      )}

      {/* Tarjetas de estadísticas principales mejoradas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Productos"
          value={resumen?.total_productos || 0}
          subtitle="En inventario"
          icon={Package}
          color="blue"
          loading={loading}
          trend={resumen?.total_productos > 0 ? 'up' : 'neutral'}
        />

        <StatCard
          title="Ventas Hoy"
          value={resumen?.ventas_hoy || 0}
          subtitle={formatearPrecio(resumen?.ingresos_hoy || 0)}
          icon={ShoppingCart}
          color="green"
          loading={loading}
          trend={resumen?.ventas_hoy > 0 ? 'up' : 'down'}
        />

        <StatCard
          title="Stock Bajo"
          value={productosStockBajo.length}
          subtitle="Productos"
          icon={AlertTriangle}
          color="orange"
          loading={loading}
          trend={productosStockBajo.length > 0 ? 'down' : 'up'}
        />

        <StatCard
          title="Por Vencer"
          value={productosVencimiento.length}
          subtitle="En 15 días"
          icon={TrendingDown}
          color="red"
          loading={loading}
          trend={productosVencimiento.length > 0 ? 'down' : 'up'}
        />
      </div>

      {/* Estadísticas de tiempo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Ventas del día */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100">Ventas Hoy</p>
              <p className="text-3xl font-bold">{resumen?.ventas_hoy || 0}</p>
              <p className="text-blue-100">{formatearPrecio(resumen?.ingresos_hoy || 0)}</p>
            </div>
            <Calendar className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        {/* Ventas de la semana */}
        <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100">Ventas Semana</p>
              <p className="text-3xl font-bold">{resumen?.ventas_semana || 0}</p>
              <p className="text-emerald-100">{formatearPrecio(resumen?.ingresos_semana || 0)}</p>
            </div>
            <BarChart3 className="w-12 h-12 text-emerald-200" />
          </div>
        </div>

        {/* Ventas del mes */}
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100">Ventas Mes</p>
              <p className="text-3xl font-bold">{resumen?.ventas_mes || 0}</p>
              <p className="text-purple-100">{formatearPrecio(resumen?.ingresos_mes || 0)}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-purple-200" />
          </div>
        </div>
      </div>

      {/* Sección de alertas y ventas recientes mejorada */}
      <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-6">
        {/* Productos próximos a vencer */}
        <div className="lg:col-span-1">
          <div className="h-full">
            <ProductAlert
              productos={productosVencimiento}
              tipo="vencimiento"
              loading={loading}
            />
          </div>
        </div>

        {/* Productos con stock bajo */}
        <div className="lg:col-span-1">
          <div className="h-full">
            <ProductAlert
              productos={productosStockBajo}
              tipo="stock"
              loading={loading}
            />
          </div>
        </div>

        {/* Últimas ventas */}
        <div className="lg:col-span-2 2xl:col-span-1">
          <div className="h-full">
            <RecentSales
              ventas={ultimasVentas}
              loading={loading}
            />
          </div>
        </div>
      </div>

      {/* Panel de estadísticas detalladas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Información del inventario */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 lg:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Inventario General</h2>
            <Eye className="w-5 h-5 text-gray-500" />
          </div>
          <div className="grid grid-cols-2 gap-4 lg:gap-6">
            <div className="text-center p-4 lg:p-6 bg-blue-50 rounded-lg">
              <Package className="w-8 h-8 lg:w-10 lg:h-10 text-blue-600 mx-auto mb-3" />
              <p className="text-2xl lg:text-3xl font-bold text-gray-800">{resumen?.total_productos || 0}</p>
              <p className="text-sm lg:text-base text-gray-600">Productos</p>
            </div>
            <div className="text-center p-4 lg:p-6 bg-purple-50 rounded-lg">
              <Tag className="w-8 h-8 lg:w-10 lg:h-10 text-purple-600 mx-auto mb-3" />
              <p className="text-2xl lg:text-3xl font-bold text-gray-800">{resumen?.total_categorias || 0}</p>
              <p className="text-sm lg:text-base text-gray-600">Categorías</p>
            </div>
            <div className="text-center p-4 lg:p-6 bg-green-50 rounded-lg">
              <Users className="w-8 h-8 lg:w-10 lg:h-10 text-green-600 mx-auto mb-3" />
              <p className="text-2xl lg:text-3xl font-bold text-gray-800">{resumen?.total_proveedores || 0}</p>
              <p className="text-sm lg:text-base text-gray-600">Proveedores</p>
            </div>
            <div className="text-center p-4 lg:p-6 bg-yellow-50 rounded-lg">
              <DollarSign className="w-8 h-8 lg:w-10 lg:h-10 text-yellow-600 mx-auto mb-3" />
              <p className="text-lg lg:text-xl font-bold text-gray-800 break-words">
                {formatearPrecio(resumen?.valor_inventario_total || 0)}
              </p>
              <p className="text-sm lg:text-base text-gray-600">Valor Total</p>
            </div>
          </div>
        </div>

        {/* Alertas críticas */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 lg:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Alertas Críticas</h2>
            <AlertTriangle className="w-5 h-5 text-orange-500" />
          </div>
          <div className="space-y-4">
            {/* Productos sin stock */}
            <div className={`p-4 lg:p-6 rounded-lg border-l-4 ${
              (resumen?.productos_sin_stock || 0) > 0 
                ? 'border-red-500 bg-red-50' 
                : 'border-green-500 bg-green-50'
            }`}>
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className={`font-medium text-base lg:text-lg ${
                    (resumen?.productos_sin_stock || 0) > 0 
                      ? 'text-red-800' 
                      : 'text-green-800'
                  }`}>
                    Productos sin Stock
                  </p>
                  <p className={`text-sm lg:text-base ${
                    (resumen?.productos_sin_stock || 0) > 0 
                      ? 'text-red-600' 
                      : 'text-green-600'
                  }`}>
                    {resumen?.productos_sin_stock || 0} productos afectados
                  </p>
                </div>
                <span className={`text-3xl lg:text-4xl font-bold flex-shrink-0 ${
                  (resumen?.productos_sin_stock || 0) > 0 
                    ? 'text-red-600' 
                    : 'text-green-600'
                }`}>
                  {resumen?.productos_sin_stock || 0}
                </span>
              </div>
            </div>

            {/* Productos por vencer */}
            <div className={`p-4 lg:p-6 rounded-lg border-l-4 ${
              (resumen?.productos_por_vencer || 0) > 0 
                ? 'border-orange-500 bg-orange-50' 
                : 'border-green-500 bg-green-50'
            }`}>
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className={`font-medium text-base lg:text-lg ${
                    (resumen?.productos_por_vencer || 0) > 0 
                      ? 'text-orange-800' 
                      : 'text-green-800'
                  }`}>
                    Productos por Vencer
                  </p>
                  <p className={`text-sm lg:text-base ${
                    (resumen?.productos_por_vencer || 0) > 0 
                      ? 'text-orange-600' 
                      : 'text-green-600'
                  }`}>
                    En los próximos 15 días
                  </p>
                </div>
                <span className={`text-3xl lg:text-4xl font-bold flex-shrink-0 ${
                  (resumen?.productos_por_vencer || 0) > 0 
                    ? 'text-orange-600' 
                    : 'text-green-600'
                }`}>
                  {resumen?.productos_por_vencer || 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;