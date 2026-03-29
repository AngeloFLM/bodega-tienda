import { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  Edit2, 
  Trash2, 
  AlertTriangle, 
  Clock, 
  Package,
  Eye,
  Download,
  RefreshCw
} from 'lucide-react';
import Button from '../components/Button.jsx';
import Modal from '../components/Modal.jsx';
import Table from '../components/Table.jsx';
import ProductoForm from '../components/ProductoForm.jsx';
import { productosService } from '../services/productos.js';
import { categoriasService } from '../services/categorias.js';
import { proveedoresService } from '../services/proveedores.js';
import { 
  formatearPrecio, 
  formatearFecha, 
  calcularDiasRestantes, 
  estaProximoVencer, 
  estaVencido,
  calcularStockTotal,
  obtenerLoteMasProximoVencer
} from '../utils/formatters.js';

/**
 * Página de Productos - Gestión completa con fechas de vencimiento y búsquedas avanzadas
 */
const Productos = () => {
  // Estados principales
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para paginación
  const [paginaActual, setPaginaActual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalProductos, setTotalProductos] = useState(0);

  // Estados para búsqueda y filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtros, setFiltros] = useState({
    categoria: '',
    proveedor: '',
    vencimiento: '', // 'vencido', 'proximo', 'vigente'
    stock: '' // 'bajo', 'normal', 'alto'
  });
  const [mostrarFiltros, setMostrarFiltros] = useState(false);

  // Estados para modales
  const [modalProducto, setModalProducto] = useState({ isOpen: false, producto: null });
  const [modalConfirm, setModalConfirm] = useState({ isOpen: false, producto: null });

  // Cargar datos iniciales
  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  // Cargar productos cuando cambie la búsqueda, filtros o página
  useEffect(() => {
    cargarProductos();
  }, [paginaActual, busqueda, filtros]);

  const cargarDatosIniciales = async () => {
    try {
      const [categoriasData, proveedoresData] = await Promise.all([
        categoriasService.getCategorias().catch(() => []),
        proveedoresService.getProveedores().catch(() => [])
      ]);

      setCategorias(categoriasData?.data || categoriasData || []);
      setProveedores(proveedoresData?.data || proveedoresData || []);
    } catch (err) {
      console.error('Error cargando datos iniciales:', err);
    }
  };

  const cargarProductos = async () => {
    try {
      setLoading(true);
      setError(null);

      // Llamar al servicio con todos los parámetros
      const response = await productosService.getProductos(paginaActual, busqueda, filtros);
      
      setProductos(response?.data || response || []);
      setTotalPaginas(response?.last_page || 1);
      setTotalProductos(response?.total || 0);

    } catch (err) {
      console.error('Error cargando productos:', err);
      setError('Error al cargar los productos. Verifique la conexión.');
    } finally {
      setLoading(false);
    }
  };

  // Funciones de búsqueda y filtros
  const manejarBusqueda = (valor) => {
    setBusqueda(valor);
    setPaginaActual(1);
  };

  const manejarFiltro = (campo, valor) => {
    setFiltros(prev => ({
      ...prev,
      [campo]: valor
    }));
    setPaginaActual(1);
  };

  const limpiarFiltros = () => {
    setBusqueda('');
    setFiltros({
      categoria: '',
      proveedor: '',
      vencimiento: '',
      stock: ''
    });
    setPaginaActual(1);
  };

  // Funciones CRUD
  const abrirModalProducto = (producto = null) => {
    setModalProducto({ isOpen: true, producto });
  };

  const cerrarModalProducto = () => {
    setModalProducto({ isOpen: false, producto: null });
  };

  const confirmarEliminar = (producto) => {
    setModalConfirm({ isOpen: true, producto });
  };

  const eliminarProducto = async () => {
    try {
      await productosService.eliminarProducto(modalConfirm.producto.id);
      setModalConfirm({ isOpen: false, producto: null });
      cargarProductos();
    } catch (err) {
      console.error('Error eliminando producto:', err);
      alert('Error al eliminar el producto');
    }
  };

  // Función para obtener el estado de vencimiento
  const getEstadoVencimiento = (fechaVencimiento) => {
    if (!fechaVencimiento) return { texto: 'Sin fecha', color: 'text-gray-500', bg: 'bg-gray-100' };
    
    if (estaVencido(fechaVencimiento)) {
      return { texto: 'Vencido', color: 'text-red-600', bg: 'bg-red-100' };
    }
    
    if (estaProximoVencer(fechaVencimiento)) {
      const dias = calcularDiasRestantes(fechaVencimiento);
      return { texto: `${dias} días`, color: 'text-amber-600', bg: 'bg-amber-100' };
    }
    
    return { texto: 'Vigente', color: 'text-green-600', bg: 'bg-green-100' };
  };

  // Función para obtener el estado de stock
  const getEstadoStock = (stock) => {
    if (stock === 0) {
      return { texto: 'Sin stock', color: 'text-red-600', bg: 'bg-red-100' };
    }
    if (stock <= 10) {
      return { texto: 'Stock bajo', color: 'text-amber-600', bg: 'bg-amber-100' };
    }
    return { texto: 'Stock normal', color: 'text-green-600', bg: 'bg-green-100' };
  };

  // Columnas de la tabla
  const columnas = [
    {
      header: 'Producto',
      key: 'nombre',
      render: (producto) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
            <Package className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900">{producto.nombre}</p>
            <p className="text-sm text-gray-500">#{producto.id}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Categoría',
      key: 'categoria',
      render: (producto) => (
        <span className="px-2 py-1 bg-cyan-100 text-cyan-800 rounded-full text-sm">
          {producto.categoria?.nombre || 'Sin categoría'}
        </span>
      )
    },
    {
      header: 'Precio',
      key: 'precio',
      render: (producto) => (
        <span className="font-medium text-gray-900">
          {formatearPrecio(producto.precio)}
        </span>
      )
    },
    {
      header: 'Stock',
      key: 'stock',
      render: (producto) => {
        const stockTotal = calcularStockTotal(producto);
        const estado = getEstadoStock(stockTotal);
        return (
          <span className={`px-2 py-1 rounded-full text-sm ${estado.bg} ${estado.color}`}>
            {stockTotal} und.
          </span>
        );
      }
    },
    {
      header: 'Vencimiento',
      key: 'vencimiento',
      render: (producto) => {
        const loteProximo = obtenerLoteMasProximoVencer(producto);

        if (!loteProximo) {
          return <span className="text-gray-500 text-sm">Sin lotes</span>;
        }

        const estado = getEstadoVencimiento(loteProximo.fecha_vencimiento);
        return (
          <div className="space-y-1">
            <span className={`px-2 py-1 rounded-full text-xs ${estado.bg} ${estado.color}`}>
              {estado.texto}
            </span>
            <p className="text-xs text-gray-500">
              {formatearFecha(loteProximo.fecha_vencimiento)}
            </p>
          </div>
        );
      }
    },
    {
      header: 'Acciones',
      key: 'acciones',
      render: (producto) => (
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => abrirModalProducto(producto)}
            className="p-1 hover:bg-gray-100"
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => abrirModalProducto(producto)}
            className="p-1 hover:bg-gray-100"
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => confirmarEliminar(producto)}
            className="p-1 hover:bg-red-100 text-red-600"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Productos</h1>
          <p className="text-gray-600">Gestión completa de inventario con control de vencimientos</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={cargarProductos}
            className="flex items-center space-x-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Actualizar</span>
          </Button>
          <Button
            variant="primary"
            onClick={() => abrirModalProducto()}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Producto</span>
          </Button>
        </div>
      </div>

      {/* Búsqueda y filtros */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Búsqueda principal */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por nombre, código de barras, descripción..."
                value={busqueda}
                onChange={(e) => manejarBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Botón de filtros */}
          <Button
            variant={mostrarFiltros ? 'primary' : 'outline'}
            onClick={() => setMostrarFiltros(!mostrarFiltros)}
            className="flex items-center space-x-2"
          >
            <Filter className="w-4 h-4" />
            <span>Filtros</span>
          </Button>
        </div>

        {/* Filtros avanzados */}
        {mostrarFiltros && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Categoría
                </label>
                <select
                  value={filtros.categoria}
                  onChange={(e) => manejarFiltro('categoria', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Todas las categorías</option>
                  {categorias.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Proveedor
                </label>
                <select
                  value={filtros.proveedor}
                  onChange={(e) => manejarFiltro('proveedor', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Todos los proveedores</option>
                  {proveedores.map((proveedor) => (
                    <option key={proveedor.id} value={proveedor.id}>
                      {proveedor.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado de Vencimiento
                </label>
                <select
                  value={filtros.vencimiento}
                  onChange={(e) => manejarFiltro('vencimiento', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Todos los estados</option>
                  <option value="vencido">Vencidos</option>
                  <option value="proximo">Próximos a vencer</option>
                  <option value="vigente">Vigentes</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado de Stock
                </label>
                <select
                  value={filtros.stock}
                  onChange={(e) => manejarFiltro('stock', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Todos los niveles</option>
                  <option value="sin_stock">Sin stock</option>
                  <option value="bajo">Stock bajo</option>
                  <option value="normal">Stock normal</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button
                variant="ghost"
                onClick={limpiarFiltros}
                className="text-gray-600"
              >
                Limpiar filtros
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Productos</p>
              <p className="text-2xl font-bold text-gray-800">{totalProductos}</p>
            </div>
            <Package className="w-8 h-8 text-emerald-600" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Stock Bajo</p>
              <p className="text-2xl font-bold text-amber-600">
                {productos.filter(p => calcularStockTotal(p) <= 10).length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-amber-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Próximos a Vencer</p>
              <p className="text-2xl font-bold text-orange-600">
                {productos.filter(p => {
                  const lote = obtenerLoteMasProximoVencer(p);
                  return lote && estaProximoVencer(lote.fecha_vencimiento);
                }).length}
              </p>
            </div>
            <Clock className="w-8 h-8 text-orange-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Vencidos</p>
              <p className="text-2xl font-bold text-red-600">
                {productos.filter(p => {
                  const lote = obtenerLoteMasProximoVencer(p);
                  return lote && estaVencido(lote.fecha_vencimiento);
                }).length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Tabla de productos */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {error && (
          <div className="p-4 bg-red-50 border-b border-red-200 text-red-700">
            {error}
          </div>
        )}

        <Table
          columns={columnas}
          data={productos}
          loading={loading}
          className="rounded-lg"
        />

        {/* Paginación */}
        {totalPaginas > 1 && (
          <div className="p-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Mostrando página {paginaActual} de {totalPaginas} ({totalProductos} productos)
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                disabled={paginaActual === 1}
                onClick={() => setPaginaActual(paginaActual - 1)}
              >
                Anterior
              </Button>
              <span className="px-3 py-1 text-sm text-gray-700">
                {paginaActual}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={paginaActual === totalPaginas}
                onClick={() => setPaginaActual(paginaActual + 1)}
              >
                Siguiente
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Modal formulario de producto */}
      <ProductoForm
        producto={modalProducto.producto}
        isOpen={modalProducto.isOpen}
        onClose={cerrarModalProducto}
        onSave={() => {
          cargarProductos();
          cerrarModalProducto();
        }}
      />

      {/* Modal de confirmación de eliminación */}
      <Modal
        isOpen={modalConfirm.isOpen}
        onClose={() => setModalConfirm({ isOpen: false, producto: null })}
        title="Confirmar Eliminación"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            ¿Estás seguro de que deseas eliminar el producto{' '}
            <strong>{modalConfirm.producto?.nombre}</strong>?
          </p>
          <p className="text-sm text-red-600">
            Esta acción no se puede deshacer.
          </p>
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => setModalConfirm({ isOpen: false, producto: null })}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={eliminarProducto}
            >
              Eliminar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Productos;