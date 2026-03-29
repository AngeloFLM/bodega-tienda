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
  History,
  RefreshCw,
  Tag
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
  const [modalPrecio, setModalPrecio] = useState({ isOpen: false, producto: null });
  const [historialPrecio, setHistorialPrecio] = useState([]);
  const [precioRapido, setPrecioRapido] = useState('');
  const [motivoPrecio, setMotivoPrecio] = useState('');
  const [loadingPrecio, setLoadingPrecio] = useState(false);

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

  const abrirModalPrecio = async (producto) => {
    setModalPrecio({ isOpen: true, producto });
    setPrecioRapido(producto?.precio ?? '');
    setMotivoPrecio('');
    setHistorialPrecio([]);

    try {
      const response = await productosService.getHistorialPrecios(producto.id);
      setHistorialPrecio(response?.historial || []);
    } catch (err) {
      console.error('Error cargando historial de precios:', err);
    }
  };

  const cerrarModalPrecio = () => {
    setModalPrecio({ isOpen: false, producto: null });
    setHistorialPrecio([]);
    setPrecioRapido('');
    setMotivoPrecio('');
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

  const guardarPrecioRapido = async () => {
    if (!modalPrecio.producto) {
      return;
    }

    try {
      setLoadingPrecio(true);
      await productosService.actualizarPrecioRapido(modalPrecio.producto.id, {
        precio: parseFloat(precioRapido),
        motivo: motivoPrecio,
      });

      await cargarProductos();
      const response = await productosService.getHistorialPrecios(modalPrecio.producto.id);
      setHistorialPrecio(response?.historial || []);
      setModalPrecio((prev) => ({
        ...prev,
        producto: {
          ...prev.producto,
          precio: parseFloat(precioRapido),
        }
      }));
      setMotivoPrecio('');
    } catch (err) {
      console.error('Error actualizando precio:', err);
      alert('No se pudo actualizar el precio.');
    } finally {
      setLoadingPrecio(false);
    }
  };

  const renderProductoCard = (producto) => {
    const stockTotal = calcularStockTotal(producto);
    const estadoStock = getEstadoStock(stockTotal);
    const loteProximo = obtenerLoteMasProximoVencer(producto);
    const estadoVencimiento = loteProximo
      ? getEstadoVencimiento(loteProximo.fecha_vencimiento)
      : { texto: 'Sin lotes', color: 'text-gray-500', bg: 'bg-gray-100' };

    return (
      <article key={producto.id} className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Package className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-gray-900">{producto.nombre}</p>
                <p className="text-xs text-gray-500">#{producto.id} {producto.categoria?.nombre ? `• ${producto.categoria.nombre}` : ''}</p>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => abrirModalPrecio(producto)}
            className="rounded-full p-2 text-emerald-700 hover:bg-emerald-50"
          >
            <History className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => abrirModalPrecio(producto)}
            className="rounded-2xl bg-emerald-50 px-4 py-3 text-left"
          >
            <p className="text-xs uppercase tracking-[0.18em] text-emerald-700">Precio</p>
            <p className="mt-1 text-lg font-bold text-emerald-800">{formatearPrecio(producto.precio)}</p>
          </button>
          <div className="rounded-2xl bg-slate-50 px-4 py-3 text-left">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Stock</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{stockTotal} und.</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${estadoStock.bg} ${estadoStock.color}`}>
            {estadoStock.texto}
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${estadoVencimiento.bg} ${estadoVencimiento.color}`}>
            {estadoVencimiento.texto}
          </span>
        </div>

        <div className="mt-4 rounded-2xl border border-gray-100 bg-gray-50 p-3">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-gray-500">Próximo vencimiento</p>
          <p className="mt-1 text-sm font-medium text-gray-800">
            {loteProximo ? formatearFecha(loteProximo.fecha_vencimiento) : 'Sin lotes registrados'}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => abrirModalProducto(producto)}
            className="justify-center rounded-2xl border border-gray-200 py-3"
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => abrirModalProducto(producto)}
            className="justify-center rounded-2xl border border-gray-200 py-3"
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => confirmarEliminar(producto)}
            className="justify-center rounded-2xl border border-red-200 py-3 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </article>
    );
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
        <button
          type="button"
          onClick={() => abrirModalPrecio(producto)}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 font-medium text-emerald-700 transition hover:bg-emerald-100"
        >
          <Tag className="h-4 w-4" />
          {formatearPrecio(producto.precio)}
        </button>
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
            onClick={() => abrirModalPrecio(producto)}
            className="p-1 hover:bg-emerald-50 text-emerald-700"
          >
            <History className="w-4 h-4" />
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Productos</h1>
          <p className="text-gray-600">Gestión completa de inventario con control de vencimientos</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:space-x-3 sm:gap-0">
          <Button
            variant="outline"
            onClick={cargarProductos}
            className="flex items-center justify-center space-x-2 rounded-xl"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Actualizar</span>
          </Button>
          <Button
            variant="primary"
            onClick={() => abrirModalProducto()}
            className="flex items-center justify-center space-x-2 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Producto</span>
          </Button>
        </div>
      </div>

      {/* Búsqueda y filtros */}
      <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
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
                className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-4 text-base focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Botón de filtros */}
          <Button
            variant={mostrarFiltros ? 'primary' : 'outline'}
            onClick={() => setMostrarFiltros(!mostrarFiltros)}
            className="flex items-center justify-center space-x-2 rounded-xl"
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
      <div className="rounded-3xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        {error && (
          <div className="p-4 bg-red-50 border-b border-red-200 text-red-700">
            {error}
          </div>
        )}

        <div className="lg:hidden p-4">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="animate-pulse rounded-3xl border border-gray-200 bg-gray-50 p-4">
                  <div className="h-5 w-1/2 rounded bg-gray-200"></div>
                  <div className="mt-4 h-20 rounded bg-gray-200"></div>
                </div>
              ))}
            </div>
          ) : productos.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-gray-300 bg-gray-50 px-4 py-10 text-center text-gray-500">
              No hay productos para mostrar.
            </div>
          ) : (
            <div className="space-y-4">
              {productos.map(renderProductoCard)}
            </div>
          )}
        </div>

        <div className="hidden lg:block">
          <Table
            columns={columnas}
            data={productos}
            loading={loading}
            className="rounded-lg"
          />
        </div>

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

      <Modal
        isOpen={modalPrecio.isOpen}
        onClose={cerrarModalPrecio}
        title={modalPrecio.producto ? `Precio e historial: ${modalPrecio.producto.nombre}` : 'Precio e historial'}
        size="lg"
      >
        <div className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">Actualización rápida</p>
              <p className="mt-3 text-sm text-gray-600">
                Cambia el precio sin entrar al formulario completo. Ideal para productos con precio variable.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nuevo precio</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={precioRapido}
                    onChange={(event) => setPrecioRapido(event.target.value)}
                    className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Motivo del cambio</label>
                  <input
                    type="text"
                    value={motivoPrecio}
                    onChange={(event) => setMotivoPrecio(event.target.value)}
                    placeholder="Ej: nuevo costo proveedor"
                    className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <Button
                  onClick={guardarPrecioRapido}
                  disabled={loadingPrecio || !precioRapido}
                  className="w-full justify-center rounded-xl"
                >
                  {loadingPrecio ? 'Guardando...' : 'Guardar nuevo precio'}
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">Historial</p>
                  <h3 className="mt-2 text-lg font-semibold text-gray-900">Cambios recientes de precio</h3>
                </div>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                  {historialPrecio.length} registro(s)
                </span>
              </div>

              <div className="mt-4 space-y-3 max-h-[24rem] overflow-y-auto">
                {historialPrecio.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
                    Aún no hay historial registrado para este producto.
                  </div>
                ) : historialPrecio.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {item.precio_anterior !== null ? `${formatearPrecio(item.precio_anterior)} -> ${formatearPrecio(item.precio_nuevo)}` : formatearPrecio(item.precio_nuevo)}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{item.motivo || 'Sin motivo especificado'}</p>
                      </div>
                      <span className="text-xs text-gray-500">{formatearFecha(item.fecha_cambio)}</span>
                    </div>
                    {item.observaciones && (
                      <p className="mt-2 text-sm text-gray-600">{item.observaciones}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Modal>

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