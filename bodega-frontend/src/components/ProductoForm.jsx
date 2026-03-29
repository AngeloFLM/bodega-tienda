import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Save, X, Plus, Trash2, Package, Mic, MicOff } from 'lucide-react';
import Button from '../components/Button.jsx';
import { productosService } from '../services/productos.js';
import { categoriasService } from '../services/categorias.js';
import { proveedoresService } from '../services/proveedores.js';

const SpeechRecognitionApi = typeof window !== 'undefined'
  ? window.SpeechRecognition || window.webkitSpeechRecognition
  : null;

/**
 * Formulario completo para crear/editar productos con gestión de lotes
 */
const ProductoForm = ({ producto, isOpen, onClose, onSave }) => {
  const [categorias, setCategorias] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [isListeningName, setIsListeningName] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(Boolean(SpeechRecognitionApi));
  const [speechError, setSpeechError] = useState('');
  const [recognition, setRecognition] = useState(null);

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

  useEffect(() => {
    if (!SpeechRecognitionApi) {
      setSpeechSupported(false);
      return undefined;
    }

    const voiceRecognition = new SpeechRecognitionApi();
    voiceRecognition.lang = 'es-PE';
    voiceRecognition.interimResults = false;
    voiceRecognition.maxAlternatives = 1;

    voiceRecognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
      if (transcript) {
        setValue('nombre', transcript, { shouldValidate: true, shouldDirty: true });
      }
      setSpeechError('');
      setIsListeningName(false);
    };

    voiceRecognition.onerror = () => {
      setSpeechError('No se pudo capturar el audio. Revisa el permiso del micrófono.');
      setIsListeningName(false);
    };

    voiceRecognition.onend = () => {
      setIsListeningName(false);
    };

    setRecognition(voiceRecognition);

    return () => {
      voiceRecognition.stop();
    };
  }, [setValue]);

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

  const toggleVoiceForName = () => {
    if (!recognition) {
      setSpeechError('La captura por voz no está disponible en este navegador.');
      return;
    }

    if (isListeningName) {
      recognition.stop();
      setIsListeningName(false);
      return;
    }

    setSpeechError('');
    setIsListeningName(true);
    recognition.start();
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 sm:items-center sm:p-4">
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-white shadow-xl sm:h-auto sm:max-h-[92vh] sm:max-w-4xl sm:rounded-3xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
          <h2 className="text-lg font-semibold text-gray-800 sm:text-xl">
            {producto ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 transition-colors duration-200 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          {loadingData ? (
            <div className="flex flex-1 justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
            </div>
          ) : (
            <>
              <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
                {/* Información básica del producto */}
                <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                  <h3 className="mb-4 text-base font-semibold text-gray-800 sm:text-lg">Información del Producto</h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="md:col-span-2">
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <label className="block text-sm font-medium text-gray-700">
                        Nombre del Producto *
                      </label>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant={isListeningName ? 'danger' : 'outline'}
                          size="sm"
                          onClick={toggleVoiceForName}
                          className="rounded-full px-3 py-2"
                        >
                          {isListeningName ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                          <span className="ml-2 hidden sm:inline">{isListeningName ? 'Escuchando...' : 'Dictar'}</span>
                        </Button>
                      </div>
                    </div>
                    <input
                      type="text"
                      {...register('nombre', { 
                        required: 'El nombre es requerido',
                        minLength: { value: 2, message: 'Mínimo 2 caracteres' }
                      })}
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="Ej: Leche Entera 1L"
                    />
                    <div className="mt-2 min-h-5">
                      {speechSupported ? (
                        <p className="text-xs text-gray-500">
                          Puedes tocar "Dictar" y hablar para llenar rápidamente el nombre del producto desde tu celular.
                        </p>
                      ) : (
                        <p className="text-xs text-amber-600">
                          La captura por voz depende del navegador. Si no aparece disponible, usa Chrome en Android.
                        </p>
                      )}
                      {speechError && (
                        <p className="text-xs text-red-500 mt-1">{speechError}</p>
                      )}
                    </div>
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
                        className="w-full rounded-xl border border-gray-300 py-3 pl-8 pr-3 text-base focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                      className="w-full rounded-xl border border-gray-300 p-3 text-base focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                      className="w-full rounded-xl border border-gray-300 p-3 text-base focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h3 className="text-base font-semibold text-gray-800 sm:text-lg">Lotes de Inventario</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={agregarLote}
                    className="flex w-full items-center justify-center space-x-2 rounded-xl sm:w-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Agregar Lote</span>
                  </Button>
                  </div>

                  {lotes.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 py-8 text-center">
                      <Package className="mx-auto mb-3 h-12 w-12 text-gray-400" />
                      <p className="text-gray-500">No hay lotes agregados</p>
                      <p className="px-4 text-sm text-gray-400">Agrega al menos un lote para registrar el inventario inicial.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {lotes.map((lote, index) => (
                        <div key={lote.id || index} className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                          <div className="mb-3 flex items-start justify-between gap-3">
                            <div>
                              <h4 className="font-medium text-gray-700">
                                Lote #{index + 1}
                                {lote.es_nuevo && <span className="ml-2 rounded-full bg-green-100 px-2 py-1 text-xs text-green-800">Nuevo</span>}
                              </h4>
                              <p className="mt-1 text-xs text-gray-500">Define stock y vencimiento desde el celular.</p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => eliminarLote(index)}
                              className="rounded-full text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-sm font-medium text-gray-700">
                                Fecha de Vencimiento *
                              </label>
                              <input
                                type="date"
                                value={lote.fecha_vencimiento}
                                onChange={(e) => actualizarLote(index, 'fecha_vencimiento', e.target.value)}
                                className="w-full rounded-xl border border-gray-300 p-3 text-base focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                required
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-sm font-medium text-gray-700">
                                Stock *
                              </label>
                              <input
                                type="number"
                                min="1"
                                value={lote.stock}
                                onChange={(e) => actualizarLote(index, 'stock', e.target.value)}
                                className="w-full rounded-xl border border-gray-300 p-3 text-base focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
              </div>

              {/* Botones de acción */}
              <div className="sticky bottom-0 border-t border-gray-200 bg-white px-4 py-4 sm:px-6">
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={loading}
                  className="w-full justify-center rounded-xl sm:w-auto"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={loading}
                  className="flex w-full items-center justify-center space-x-2 rounded-xl sm:w-auto"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{loading ? 'Guardando...' : 'Guardar Producto'}</span>
                </Button>
                </div>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default ProductoForm;