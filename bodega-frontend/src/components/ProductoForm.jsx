import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Save, X, Plus, Trash2, Calendar, Package } from 'lucide-react';
import Button from '../components/Button.jsx';
import { productosService } from '../services/productos.js';
import { categoriasService } from '../services/categorias.js';
import { proveedoresService } from '../services/proveedores.js';

/**
 * Formulario completo para crear/editar productos con gestión de lotes
 */
const ProductoForm = ({ producto, isOpen, onClose, onSave }) => {
  const [categorias, setCategorias] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch
  } = useForm({
    defaultValues: {
      nombre: '',
      precio: '',
      categoria_id: '',
      proveedor_id: ''
    }
  });

  // Cargar datos iniciales
  useEffect(() => {
    if (isOpen) {
      cargarDatosFormulario();
    }
  }, [isOpen]);

  // Cargar datos del producto cuando se abre para editar
  useEffect(() => {
    if (producto) {
      reset({
        nombre: producto.nombre || '',
        precio: producto.precio || '',
        categoria_id: producto.categoria_id || '',
        proveedor_id: producto.proveedor_id || ''
      });
      setLotes(producto.lotes || []);
    } else {
      reset({
        nombre: '',
        precio: '',
        categoria_id: '',
        proveedor_id: ''
      });
      setLotes([]);
    }
  }, [producto, reset]);

  const cargarDatosFormulario = async () => {
    try {
      setLoadingData(true);
      const [categoriasData, proveedoresData] = await Promise.all([
        categoriasService.getCategorias().catch(() => []),
        proveedoresService.getProveedores().catch(() => [])
      ]);

      setCategorias(categoriasData?.data || categoriasData || []);
      setProveedores(proveedoresData?.data || proveedoresData || []);
    } catch (err) {
      console.error('Error cargando datos del formulario:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const agregarLote = () => {
    const nuevoLote = {
      id: Date.now(), // ID temporal para lotes nuevos
      fecha_vencimiento: '',
      stock: '',
      es_nuevo: true
    };
    setLotes([...lotes, nuevoLote]);
  };

  const actualizarLote = (index, campo, valor) => {
    const nuevosLotes = [...lotes];
    nuevosLotes[index][campo] = valor;
    setLotes(nuevosLotes);
  };

  const eliminarLote = (index) => {
    const nuevosLotes = lotes.filter((_, i) => i !== index);
    setLotes(nuevosLotes);
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      // Preparar datos del producto (solo campos que existen en BD)
      const datosProducto = {
        nombre: data.nombre,
        precio: parseFloat(data.precio),
        categoria_id: parseInt(data.categoria_id),
        proveedor_id: data.proveedor_id ? parseInt(data.proveedor_id) : null,
        lotes: lotes.filter(lote => lote.stock && lote.fecha_vencimiento).map(lote => ({
          stock: parseInt(lote.stock),
          fecha_vencimiento: lote.fecha_vencimiento,
          ...(lote.id && !lote.es_nuevo && { id: lote.id }) // Solo incluir ID si es lote existente
        }))
      };

      let resultado;
      if (producto) {
        // Actualizar producto existente
        resultado = await productosService.actualizarProducto(producto.id, datosProducto);
      } else {
        // Crear nuevo producto
        resultado = await productosService.crearProducto(datosProducto);
      }

      onSave(resultado);
      onClose();
      
    } catch (err) {
      console.error('Error guardando producto:', err);
      alert('Error al guardar el producto. Verifique los datos e intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-start justify-center pt-8">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl mx-4 mb-8">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            {producto ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {loadingData ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
            </div>
          ) : (
            <>
              {/* Información básica del producto */}
              <div>
                <h3 className="text-lg font-medium text-gray-800 mb-4">Información del Producto</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre del Producto *
                    </label>
                    <input
                      type="text"
                      {...register('nombre', { 
                        required: 'El nombre es requerido',
                        minLength: { value: 2, message: 'Mínimo 2 caracteres' }
                      })}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      placeholder="Ej: Leche Entera 1L"
                    />
                    {errors.nombre && (
                      <p className="text-red-500 text-sm mt-1">{errors.nombre.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Precio de Venta *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        step="0.01"
                        {...register('precio', { 
                          required: 'El precio es requerido',
                          min: { value: 0, message: 'El precio debe ser mayor a 0' }
                        })}
                        className="w-full pl-8 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        placeholder="0.00"
                      />
                    </div>
                    {errors.precio && (
                      <p className="text-red-500 text-sm mt-1">{errors.precio.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Categoría *
                    </label>
                    <select
                      {...register('categoria_id', { required: 'La categoría es requerida' })}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    >
                      <option value="">Seleccionar categoría</option>
                      {categorias.map((categoria) => (
                        <option key={categoria.id} value={categoria.id}>
                          {categoria.nombre}
                        </option>
                      ))}
                    </select>
                    {errors.categoria_id && (
                      <p className="text-red-500 text-sm mt-1">{errors.categoria_id.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Proveedor
                    </label>
                    <select
                      {...register('proveedor_id')}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    >
                      <option value="">Sin proveedor</option>
                      {proveedores.map((proveedor) => (
                        <option key={proveedor.id} value={proveedor.id}>
                          {proveedor.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Gestión de lotes */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-800">Lotes de Inventario</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={agregarLote}
                    className="flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar Lote</span>
                  </Button>
                </div>

                {lotes.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                    <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">No hay lotes agregados</p>
                    <p className="text-sm text-gray-400">Agregue al menos un lote para gestionar el inventario</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {lotes.map((lote, index) => (
                      <div key={lote.id || index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-700">
                            Lote #{index + 1}
                            {lote.es_nuevo && <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Nuevo</span>}
                          </h4>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => eliminarLote(index)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Fecha de Vencimiento *
                            </label>
                            <input
                              type="date"
                              value={lote.fecha_vencimiento}
                              onChange={(e) => actualizarLote(index, 'fecha_vencimiento', e.target.value)}
                              className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                              required
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Stock *
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={lote.stock}
                              onChange={(e) => actualizarLote(index, 'stock', e.target.value)}
                              className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                              placeholder="Cantidad de unidades"
                              required
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Botones de acción */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={loading}
                  className="flex items-center space-x-2"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{loading ? 'Guardando...' : 'Guardar Producto'}</span>
                </Button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default ProductoForm;