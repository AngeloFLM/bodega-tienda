import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  LoaderCircle,
  Mic,
  MicOff,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react';
import Button from '../components/Button.jsx';
import { productosService } from '../services/productos.js';
import { ventasService } from '../services/ventas.js';
import {
  calcularDiasRestantes,
  calcularStockTotal,
  formatearFecha,
  formatearPrecio,
  obtenerLoteMasProximoVencer,
} from '../utils/formatters.js';

const SpeechRecognitionApi = typeof window !== 'undefined'
  ? window.SpeechRecognition || window.webkitSpeechRecognition
  : null;

const Ventas = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [productos, setProductos] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [observaciones, setObservaciones] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    cargarProductosRapido('');
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      cargarProductosRapido(searchTerm);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (!SpeechRecognitionApi) {
      return undefined;
    }

    const recognition = new SpeechRecognitionApi();
    recognition.lang = 'es-PE';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      setSearchTerm(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  const cargarProductosRapido = async (query) => {
    try {
      setLoading(true);
      setError(null);
      const data = await productosService.buscarProductosRapido(query);
      setProductos(Array.isArray(data) ? data : data?.data || []);
    } catch {
      setError('No se pudieron cargar los productos para venta.');
    } finally {
      setLoading(false);
    }
  };

  const cartSummary = useMemo(() => cartItems.reduce((acc, item) => {
    const subtotal = item.precio * item.cantidad;
    acc.items += item.cantidad;
    acc.total += subtotal;
    return acc;
  }, { items: 0, total: 0 }), [cartItems]);

  const productosFiltrados = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();

    return productos
      .filter((producto) => {
        if (!normalized) {
          return true;
        }

        const haystack = [
          producto.nombre,
          producto.codigo_interno,
          producto.codigo_barras,
          producto.categoria?.nombre,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return haystack.includes(normalized);
      })
      .slice(0, 12);
  }, [productos, searchTerm]);

  const agregarAlCarrito = (producto) => {
    const stockTotal = calcularStockTotal(producto);

    setCartItems((prev) => {
      const existente = prev.find((item) => item.id === producto.id);

      if (existente) {
        if (existente.cantidad >= stockTotal) {
          setError(`No hay más stock disponible para ${producto.nombre}.`);
          return prev;
        }

        return prev.map((item) => item.id === producto.id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item);
      }

      return [
        ...prev,
        {
          id: producto.id,
          nombre: producto.nombre,
          precio: Number(producto.precio),
          cantidad: 1,
          stockTotal,
          producto,
        }
      ];
    });
  };

  const actualizarCantidad = (productoId, delta) => {
    setCartItems((prev) => prev.flatMap((item) => {
      if (item.id !== productoId) {
        return [item];
      }

      const nuevaCantidad = item.cantidad + delta;
      if (nuevaCantidad <= 0) {
        return [];
      }

      if (nuevaCantidad > item.stockTotal) {
        setError(`La cantidad supera el stock disponible de ${item.nombre}.`);
        return [item];
      }

      return [{ ...item, cantidad: nuevaCantidad }];
    }));
  };

  const eliminarDelCarrito = (productoId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productoId));
  };

  const limpiarVenta = () => {
    setCartItems([]);
    setObservaciones('');
    setSuccessMessage('');
    setError(null);
  };

  const guardarVenta = async () => {
    if (cartItems.length === 0) {
      setError('Agrega al menos un producto antes de registrar la venta.');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await ventasService.crearVenta({
        items: cartItems.map((item) => ({
          producto_id: item.id,
          cantidad: item.cantidad,
        })),
        metodo_pago: metodoPago,
        observaciones,
      });

      setSuccessMessage('Venta registrada correctamente.');
      setCartItems([]);
      setObservaciones('');
      await cargarProductosRapido(searchTerm);
    } catch (err) {
      setError(err?.message || 'No se pudo registrar la venta.');
    } finally {
      setSaving(false);
    }
  };

  const toggleVoiceSearch = () => {
    if (!recognitionRef.current) {
      setError('La búsqueda por voz no está disponible en este navegador.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    setError(null);
    setIsListening(true);
    recognitionRef.current.start();
  };

  const getEstadoStock = (stockTotal, stockMinimo = 10) => {
    if (stockTotal <= 0) {
      return {
        label: 'Sin stock',
        tone: 'bg-red-100 text-red-700',
      };
    }

    if (stockTotal <= stockMinimo) {
      return {
        label: 'Stock bajo',
        tone: 'bg-amber-100 text-amber-700',
      };
    }

    return {
      label: 'Disponible',
      tone: 'bg-emerald-100 text-emerald-700',
    };
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.18),_transparent_35%),linear-gradient(135deg,_#ffffff_0%,_#f4fbf8_45%,_#eefbf7_100%)] shadow-sm">
        <div className="grid gap-6 p-5 sm:p-6 xl:grid-cols-[1.3fr_0.9fr] xl:p-8">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
              <Sparkles className="h-4 w-4" />
              Venta rápida para mostrador
            </span>
            <div className="space-y-3">
              <h1 className="max-w-2xl text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                Cobra rápido, consulta precios al instante y controla el stock sin fricción.
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Esta pantalla está pensada para la operación diaria: búsqueda inmediata de productos,
                carrito simple, alertas de vencimiento y registro de venta desde móvil o escritorio.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/70 bg-white/80 p-4 backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Productos visibles</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{productos.length}</p>
                <p className="mt-1 text-sm text-slate-500">Lista rápida para venta y consulta</p>
              </div>
              <div className="rounded-2xl border border-white/70 bg-white/80 p-4 backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Items en carrito</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{cartSummary.items}</p>
                <p className="mt-1 text-sm text-slate-500">Preparados para registrar</p>
              </div>
              <div className="rounded-2xl border border-white/70 bg-white/80 p-4 backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Total actual</p>
                <p className="mt-2 text-3xl font-bold text-emerald-700">{formatearPrecio(cartSummary.total)}</p>
                <p className="mt-1 text-sm text-slate-500">Venta estimada en pantalla</p>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] border border-slate-200 bg-slate-950 p-5 text-slate-50 shadow-lg sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">Modo operativo</p>
                <h2 className="mt-2 text-2xl font-bold">Panel de cobro</h2>
              </div>
              <div className="rounded-2xl bg-white/10 p-3">
                <ShoppingCart className="h-6 w-6 text-emerald-300" />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="rounded-2xl bg-white/5 p-4">
                <p className="text-sm text-slate-300">Método de pago</p>
                <select
                  value={metodoPago}
                  onChange={(event) => setMetodoPago(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none ring-0"
                >
                  <option value="efectivo">Efectivo</option>
                  <option value="yape">Yape</option>
                  <option value="plin">Plin</option>
                  <option value="transferencia">Transferencia</option>
                </select>
              </div>

              <div className="rounded-2xl bg-white/5 p-4">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>Total en carrito</span>
                  <Wallet className="h-4 w-4 text-emerald-300" />
                </div>
                <p className="mt-3 text-4xl font-black text-white">{formatearPrecio(cartSummary.total)}</p>
                <p className="mt-2 text-sm text-slate-400">{cartSummary.items} unidad(es) seleccionadas</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Button
                  onClick={guardarVenta}
                  disabled={saving || cartItems.length === 0}
                  className="justify-center rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-400 disabled:bg-slate-700"
                >
                  {saving ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                  Registrar venta
                </Button>
                <Button
                  variant="ghost"
                  onClick={limpiarVenta}
                  className="justify-center rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 hover:bg-white/10"
                >
                  Limpiar carrito
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {(error || successMessage) && (
        <div className="grid gap-3">
          {error && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {successMessage && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {successMessage}
            </div>
          )}
        </div>
      )}

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-4 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Buscador rápido</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">Productos para cobrar</h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1 sm:min-w-[320px]">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Busca por nombre, categoría o código"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
                />
              </div>
              <Button
                type="button"
                onClick={toggleVoiceSearch}
                variant="outline"
                className={`justify-center rounded-2xl px-4 py-3 text-sm font-semibold ${isListening ? 'border-red-300 bg-red-50 text-red-600 hover:bg-red-100' : 'border-slate-300 text-slate-700 hover:bg-slate-100'}`}
              >
                {isListening ? <MicOff className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
                {isListening ? 'Escuchando...' : 'Buscar con voz'}
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {loading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="animate-pulse rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <div className="h-4 w-20 rounded bg-slate-200"></div>
                  <div className="mt-3 h-8 w-3/4 rounded bg-slate-200"></div>
                  <div className="mt-4 h-16 rounded bg-slate-200"></div>
                </div>
              ))
            ) : productosFiltrados.length === 0 ? (
              <div className="col-span-full rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-slate-500">
                No encontramos productos con ese criterio. Prueba con otro nombre o usa búsqueda por voz.
              </div>
            ) : (
              productosFiltrados.map((producto) => {
                const stockTotal = calcularStockTotal(producto);
                const loteMasProximo = obtenerLoteMasProximoVencer(producto);
                const estadoStock = getEstadoStock(stockTotal, producto.stock_minimo);
                const diasRestantes = loteMasProximo ? calcularDiasRestantes(loteMasProximo.fecha_vencimiento) : null;

                return (
                  <article
                    key={producto.id}
                    className="group flex h-full flex-col rounded-[26px] border border-slate-200 bg-[linear-gradient(180deg,_#ffffff_0%,_#f8fafc_100%)] p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                          {producto.categoria?.nombre || 'Sin categoría'}
                        </p>
                        <h3 className="mt-2 line-clamp-2 text-lg font-bold text-slate-900">{producto.nombre}</h3>
                      </div>
                      <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-600">
                        <Package className="h-5 w-5" />
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${estadoStock.tone}`}>
                        {estadoStock.label}
                      </span>
                      {producto.codigo_interno && (
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                          {producto.codigo_interno}
                        </span>
                      )}
                    </div>

                    <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                      <div className="rounded-2xl bg-slate-50 p-3">
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Precio</p>
                        <p className="mt-2 text-lg font-bold text-emerald-700">{formatearPrecio(producto.precio)}</p>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-3">
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Stock total</p>
                        <p className="mt-2 text-lg font-bold text-slate-900">{stockTotal}</p>
                      </div>
                    </div>

                    <div className="mt-4 flex-1 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-sm text-slate-600">
                      {loteMasProximo ? (
                        <div className="space-y-1">
                          <p className="font-semibold text-slate-900">Próximo vencimiento</p>
                          <p>{formatearFecha(loteMasProximo.fecha_vencimiento)}</p>
                          <p className={`${diasRestantes !== null && diasRestantes <= 7 ? 'text-red-600' : 'text-slate-500'}`}>
                            {diasRestantes !== null
                              ? diasRestantes < 0
                                ? `Vencido hace ${Math.abs(diasRestantes)} día(s)`
                                : `Vence en ${diasRestantes} día(s)`
                              : 'Sin dato disponible'}
                          </p>
                        </div>
                      ) : (
                        <p className="text-slate-500">Sin lotes registrados para mostrar vencimiento.</p>
                      )}
                    </div>

                    <Button
                      onClick={() => agregarAlCarrito(producto)}
                      disabled={stockTotal <= 0}
                      className="mt-5 justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Agregar al carrito
                    </Button>
                  </article>
                );
              })
            )}
          </div>
        </div>

        <aside className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Carrito activo</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900">Resumen de venta</h2>
            </div>
            <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
              <ShoppingCart className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <textarea
              value={observaciones}
              onChange={(event) => setObservaciones(event.target.value)}
              rows={3}
              placeholder="Observaciones opcionales de la venta"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
            />

            <div className="space-y-3">
              {cartItems.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center text-sm text-slate-500">
                  Tu carrito está vacío. Agrega productos desde el panel izquierdo.
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">{item.nombre}</p>
                        <p className="text-sm text-slate-500">{formatearPrecio(item.precio)} c/u</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => eliminarDelCarrito(item.id)}
                        className="rounded-xl p-2 text-slate-400 transition hover:bg-red-100 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-2xl border border-slate-200 bg-white p-1">
                        <button
                          type="button"
                          onClick={() => actualizarCantidad(item.id, -1)}
                          className="rounded-xl px-3 py-2 text-slate-600 transition hover:bg-slate-100"
                        >
                          -
                        </button>
                        <span className="min-w-12 px-3 text-center text-sm font-semibold text-slate-900">{item.cantidad}</span>
                        <button
                          type="button"
                          onClick={() => actualizarCantidad(item.id, 1)}
                          className="rounded-xl px-3 py-2 text-slate-600 transition hover:bg-slate-100"
                        >
                          +
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Subtotal</p>
                        <p className="text-lg font-bold text-emerald-700">{formatearPrecio(item.precio * item.cantidad)}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-[28px] bg-slate-950 p-5 text-white">
              <div className="flex items-center justify-between text-sm text-slate-300">
                <span>Total de unidades</span>
                <span>{cartSummary.items}</span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Monto total</p>
                  <p className="mt-2 text-4xl font-black text-white">{formatearPrecio(cartSummary.total)}</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3 text-emerald-300">
                  <Wallet className="h-6 w-6" />
                </div>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default Ventas;