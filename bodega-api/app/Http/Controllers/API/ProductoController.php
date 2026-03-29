<?php
namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\HistorialPrecio;
use App\Models\MovimientoInventario;
use App\Models\Producto;

class ProductoController extends Controller
{
    public function index(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        $productos = Producto::with(['lotes', 'proveedor', 'categoria'])->paginate($perPage);
        return response()->json($productos);
    }

    public function show($id)
    {
        $p = Producto::with([
            'lotes',
            'proveedor',
            'categoria',
            'historialPrecios' => function ($query) {
                $query->orderByDesc('fecha_cambio')->limit(10);
            }
        ])->find($id);
        if (!$p) return response()->json(['message'=>'Producto no encontrado'], 404);
        return response()->json($p);
    }

    public function store(Request $request)
    {
        $v = $request->validate([
            'nombre' => 'required|string|max:150',
            'codigo_interno' => 'nullable|string|max:50',
            'codigo_barras' => 'nullable|string|max:100',
            'categoria_id' => 'required|integer|exists:categorias,id',
            'precio' => 'required|numeric|min:0',
            'unidad_medida' => 'nullable|string|max:20',
            'stock_minimo' => 'nullable|integer|min:0',
            'activo' => 'nullable|boolean',
            'proveedor_id' => 'nullable|integer|exists:proveedores,id',
            'lotes' => 'array',
            'lotes.*.stock' => 'required_with:lotes|integer|min:1',
            'lotes.*.codigo_lote' => 'nullable|string|max:80',
            'lotes.*.fecha_ingreso' => 'nullable|date',
            'lotes.*.stock_inicial' => 'nullable|integer|min:0',
            'lotes.*.costo_unitario' => 'nullable|numeric|min:0',
            'lotes.*.fecha_vencimiento' => 'required_with:lotes|date',
            'lotes.*.estado' => 'nullable|string|in:vigente,agotado,vencido'
        ]);

        $producto = Producto::create([
            'nombre' => $v['nombre'],
            'codigo_interno' => $v['codigo_interno'] ?? null,
            'codigo_barras' => $v['codigo_barras'] ?? null,
            'categoria_id' => $v['categoria_id'],
            'precio' => $v['precio'],
            'unidad_medida' => $v['unidad_medida'] ?? 'unidad',
            'stock_minimo' => $v['stock_minimo'] ?? 10,
            'activo' => $v['activo'] ?? true,
            'proveedor_id' => $v['proveedor_id'] ?? null,
        ]);

        HistorialPrecio::create([
            'producto_id' => $producto->id,
            'precio_anterior' => null,
            'precio_nuevo' => $producto->precio,
            'motivo' => 'alta_producto',
            'observaciones' => 'Precio inicial registrado al crear el producto',
        ]);

        if (isset($v['lotes']) && count($v['lotes']) > 0) {
            foreach ($v['lotes'] as $loteData) {
                $lote = \App\Models\Lote::create([
                    'producto_id' => $producto->id,
                    'codigo_lote' => $loteData['codigo_lote'] ?? null,
                    'stock' => $loteData['stock'],
                    'fecha_ingreso' => $loteData['fecha_ingreso'] ?? null,
                    'stock_inicial' => $loteData['stock_inicial'] ?? $loteData['stock'],
                    'costo_unitario' => $loteData['costo_unitario'] ?? null,
                    'fecha_vencimiento' => $loteData['fecha_vencimiento'],
                    'estado' => $loteData['estado'] ?? 'vigente',
                ]);

                MovimientoInventario::create([
                    'producto_id' => $producto->id,
                    'lote_id' => $lote->id,
                    'tipo_movimiento' => 'entrada',
                    'cantidad' => $loteData['stock'],
                    'costo_unitario' => $loteData['costo_unitario'] ?? null,
                    'referencia_tipo' => 'producto_alta',
                    'referencia_id' => $producto->id,
                    'observacion' => 'Entrada inicial registrada al crear el producto',
                ]);
            }
        }

        $producto = Producto::with(['lotes', 'proveedor', 'categoria'])->find($producto->id);
        
        return response()->json($producto, 201);
    }

    public function update(Request $request, $id)
    {
        $producto = Producto::find($id);
        if (!$producto) return response()->json(['message'=>'No encontrado'], 404);

        $v = $request->validate([
            'nombre' => 'sometimes|required|string|max:150',
            'codigo_interno' => 'sometimes|nullable|string|max:50',
            'codigo_barras' => 'sometimes|nullable|string|max:100',
            'categoria_id' => 'sometimes|required|integer|exists:categorias,id',
            'precio' => 'sometimes|required|numeric|min:0',
            'motivo' => 'sometimes|nullable|string|max:150',
            'observaciones' => 'sometimes|nullable|string',
            'unidad_medida' => 'sometimes|nullable|string|max:20',
            'stock_minimo' => 'sometimes|nullable|integer|min:0',
            'activo' => 'sometimes|boolean',
            'proveedor_id' => 'nullable|integer|exists:proveedores,id',
            'lotes' => 'array',
            'lotes.*.stock' => 'required_with:lotes|integer|min:1',
            'lotes.*.fecha_vencimiento' => 'required_with:lotes|date',
            'lotes.*.id' => 'sometimes|integer|exists:lotes,id',
            'lotes.*.codigo_lote' => 'nullable|string|max:80',
            'lotes.*.fecha_ingreso' => 'nullable|date',
            'lotes.*.stock_inicial' => 'nullable|integer|min:0',
            'lotes.*.costo_unitario' => 'nullable|numeric|min:0',
            'lotes.*.estado' => 'nullable|string|in:vigente,agotado,vencido'
        ]);

        $precioAnterior = $producto->precio;

        $producto->update([
            'nombre' => $v['nombre'] ?? $producto->nombre,
            'codigo_interno' => array_key_exists('codigo_interno', $v) ? $v['codigo_interno'] : $producto->codigo_interno,
            'codigo_barras' => array_key_exists('codigo_barras', $v) ? $v['codigo_barras'] : $producto->codigo_barras,
            'categoria_id' => $v['categoria_id'] ?? $producto->categoria_id,
            'precio' => $v['precio'] ?? $producto->precio,
            'unidad_medida' => array_key_exists('unidad_medida', $v) ? ($v['unidad_medida'] ?? 'unidad') : $producto->unidad_medida,
            'stock_minimo' => array_key_exists('stock_minimo', $v) ? ($v['stock_minimo'] ?? 10) : $producto->stock_minimo,
            'activo' => $v['activo'] ?? $producto->activo,
            'proveedor_id' => array_key_exists('proveedor_id', $v) ? $v['proveedor_id'] : $producto->proveedor_id,
        ]);

        if (array_key_exists('precio', $v) && (float) $precioAnterior !== (float) $producto->precio) {
            HistorialPrecio::create([
                'producto_id' => $producto->id,
                'precio_anterior' => $precioAnterior,
                'precio_nuevo' => $producto->precio,
                'motivo' => $v['motivo'] ?? 'actualizacion_manual',
                'observaciones' => $v['observaciones'] ?? 'Cambio de precio registrado desde actualizacion de producto',
            ]);
        }

        if (isset($v['lotes'])) {
            $lotesActualizados = [];
            
            foreach ($v['lotes'] as $loteData) {
                if (isset($loteData['id'])) {
                    $lote = \App\Models\Lote::where('id', $loteData['id'])
                                           ->where('producto_id', $producto->id)
                                           ->first();
                    if ($lote) {
                        $stockAnterior = $lote->stock;

                        $lote->update([
                            'stock' => $loteData['stock'],
                            'codigo_lote' => $loteData['codigo_lote'] ?? $lote->codigo_lote,
                            'fecha_ingreso' => $loteData['fecha_ingreso'] ?? $lote->fecha_ingreso,
                            'stock_inicial' => $loteData['stock_inicial'] ?? $lote->stock_inicial,
                            'costo_unitario' => $loteData['costo_unitario'] ?? $lote->costo_unitario,
                            'fecha_vencimiento' => $loteData['fecha_vencimiento'],
                            'estado' => $loteData['estado'] ?? $lote->estado,
                        ]);

                        if ($stockAnterior !== (int) $loteData['stock']) {
                            MovimientoInventario::create([
                                'producto_id' => $producto->id,
                                'lote_id' => $lote->id,
                                'tipo_movimiento' => 'ajuste',
                                'cantidad' => abs($stockAnterior - (int) $loteData['stock']),
                                'costo_unitario' => $loteData['costo_unitario'] ?? $lote->costo_unitario,
                                'referencia_tipo' => 'producto_actualizacion',
                                'referencia_id' => $producto->id,
                                'observacion' => "Ajuste de stock manual de {$stockAnterior} a {$loteData['stock']}",
                            ]);
                        }

                        $lotesActualizados[] = $lote->id;
                    }
                } else {
                    $nuevoLote = \App\Models\Lote::create([
                        'producto_id' => $producto->id,
                        'codigo_lote' => $loteData['codigo_lote'] ?? null,
                        'stock' => $loteData['stock'],
                        'fecha_ingreso' => $loteData['fecha_ingreso'] ?? null,
                        'stock_inicial' => $loteData['stock_inicial'] ?? $loteData['stock'],
                        'costo_unitario' => $loteData['costo_unitario'] ?? null,
                        'fecha_vencimiento' => $loteData['fecha_vencimiento'],
                        'estado' => $loteData['estado'] ?? 'vigente',
                    ]);

                    MovimientoInventario::create([
                        'producto_id' => $producto->id,
                        'lote_id' => $nuevoLote->id,
                        'tipo_movimiento' => 'entrada',
                        'cantidad' => $loteData['stock'],
                        'costo_unitario' => $loteData['costo_unitario'] ?? null,
                        'referencia_tipo' => 'producto_actualizacion',
                        'referencia_id' => $producto->id,
                        'observacion' => 'Nuevo lote agregado desde actualizacion del producto',
                    ]);

                    $lotesActualizados[] = $nuevoLote->id;
                }
            }
        }

        $producto = Producto::with(['lotes', 'proveedor', 'categoria'])->find($producto->id);
        
        return response()->json($producto);
    }

    public function destroy($id)
    {
        $p = Producto::find($id);
        if (!$p) return response()->json(['message'=>'No encontrado'], 404);
        $p->delete();
        return response()->json(['message'=>'Eliminado']);
    }

    // Buscador rápido por q (nombre) o category
    public function search(Request $request)
    {
        $q = $request->query('q');
        $cat = $request->query('categoria_id');
        $proveedor = $request->query('proveedor_id');
        $perPage = $request->query('per_page', 15);

        $query = Producto::with(['lotes', 'proveedor', 'categoria']);

        if ($q) {
            $query->where(function ($subQuery) use ($q) {
                $subQuery->where('nombre', 'like', "%$q%")
                    ->orWhere('codigo_interno', 'like', "%$q%")
                    ->orWhere('codigo_barras', 'like', "%$q%");
            });
        }
        if ($cat) $query->where('categoria_id', $cat);
        if ($proveedor) $query->where('proveedor_id', $proveedor);

        // Opción para obtener todos los resultados o paginados
        if ($request->query('all') === 'true') {
            return response()->json($query->get());
        }

        return response()->json($query->paginate($perPage));
    }

    public function historialPrecios($id)
    {
        $producto = Producto::select('id', 'nombre', 'precio', 'codigo_interno', 'codigo_barras')
            ->find($id);

        if (!$producto) {
            return response()->json(['message' => 'Producto no encontrado'], 404);
        }

        $historial = HistorialPrecio::where('producto_id', $producto->id)
            ->orderByDesc('fecha_cambio')
            ->limit(20)
            ->get();

        return response()->json([
            'producto' => $producto,
            'historial' => $historial,
        ]);
    }

    // Alertas de proximidad a vencimiento (por defecto 15 días) - incluye productos vencidos
    public function expiring(Request $request)
    {
        $days = (int) $request->query('days', 15);
        $fecha_limite = now()->addDays($days)->toDateString();
        
        // Incluir productos vencidos (hasta 30 días atrás) y próximos a vencer
        $fecha_vencidos_limite = now()->subDays(30)->toDateString();

        $lotes = \App\Models\Lote::where(function($query) use ($fecha_limite, $fecha_vencidos_limite) {
                // Productos próximos a vencer (en el rango de días especificado)
                $query->where('fecha_vencimiento', '<=', $fecha_limite)
                      ->where('fecha_vencimiento', '>=', now()->toDateString())
                      // O productos ya vencidos (hasta 30 días atrás)
                      ->orWhere(function($subQuery) use ($fecha_vencidos_limite) {
                          $subQuery->where('fecha_vencimiento', '<', now()->toDateString())
                                   ->where('fecha_vencimiento', '>=', $fecha_vencidos_limite);
                      });
            })
            ->where('stock', '>', 0) // Solo lotes con stock disponible
            ->with(['producto.categoria', 'producto.proveedor'])
            ->orderBy('fecha_vencimiento', 'asc')
            ->get();

        // Transformar datos para incluir información del producto directamente
        $productosConVencimiento = $lotes->map(function ($lote) {
            $fechaVencimiento = \Carbon\Carbon::parse($lote->fecha_vencimiento);
            $hoy = \Carbon\Carbon::today();
            
            // Calcular días de manera más precisa usando startOfDay para evitar decimales
            $diasRestantes = $hoy->diffInDays($fechaVencimiento->startOfDay(), false);
            $estaVencido = $fechaVencimiento->startOfDay()->lt($hoy);
            
            // Asegurar que los días sean números enteros
            $diasRestantes = (int) $diasRestantes;
            
            return [
                'id' => $lote->producto->id,
                'nombre' => $lote->producto->nombre,
                'precio' => (float) $lote->producto->precio,
                'categoria' => $lote->producto->categoria->nombre ?? 'Sin categoría',
                'proveedor' => $lote->producto->proveedor->nombre ?? 'Sin proveedor',
                'lote_id' => $lote->id,
                'stock' => (int) $lote->stock,
                'fecha_vencimiento' => $lote->fecha_vencimiento,
                'fecha_vencimiento_formateada' => $fechaVencimiento->format('d/m/Y'),
                'dias_restantes' => $estaVencido ? -abs($diasRestantes) : $diasRestantes,
                'esta_vencido' => $estaVencido,
                'estado_vencimiento' => $estaVencido ? 'vencido' : 
                    ($diasRestantes <= 3 ? 'critico' : 
                    ($diasRestantes <= 7 ? 'advertencia' : 'normal'))
            ];
        });

        return response()->json($productosConVencimiento);
    }

    // Productos con stock bajo (por defecto menos de 10 unidades)
    public function lowStock(Request $request)
    {
        $minStock = (int) $request->query('min', 10);

        $productos = Producto::with(['lotes' => function($query) {
            $query->where('stock', '>', 0);
        }, 'categoria', 'proveedor'])
        ->get()
        ->map(function($producto) {
            $stockTotal = (int) $producto->lotes->sum('stock');
            
            return [
                'id' => $producto->id,
                'nombre' => $producto->nombre,
                'precio' => (float) $producto->precio,
                'categoria' => $producto->categoria->nombre ?? 'Sin categoría',
                'proveedor' => $producto->proveedor->nombre ?? 'Sin proveedor',
                'stock_total' => $stockTotal,
                'stock' => $stockTotal, // Para compatibilidad
                'lotes_count' => $producto->lotes->count(),
                'lotes' => $producto->lotes->map(function($lote) {
                    return [
                        'id' => $lote->id,
                        'stock' => (int) $lote->stock,
                        'fecha_vencimiento' => $lote->fecha_vencimiento
                    ];
                })
            ];
        })
        ->filter(function($producto) use ($minStock) {
            return $producto['stock_total'] < $minStock;
        })
        ->values();

        return response()->json($productos);
    }

    // Resumen general para dashboard
    public function dashboardResumen()
    {
        // Calcular estadísticas básicas
        $totalProductos = Producto::count();
        $totalCategorias = \App\Models\Categoria::count();
        $totalProveedores = \App\Models\Proveedor::count();
        $totalLotes = \App\Models\Lote::count();
        
        // Productos sin stock
        $productosSinStock = Producto::whereDoesntHave('lotes', function($query) {
            $query->where('stock', '>', 0);
        })->count();
        
        // Productos por vencer en los próximos 15 días
        $productosPorVencer = \App\Models\Lote::where('fecha_vencimiento', '<=', now()->addDays(15))
            ->where('fecha_vencimiento', '>=', now())
            ->where('stock', '>', 0)
            ->distinct('producto_id')
            ->count('producto_id');
            
        // Ventas de hoy
        $ventasHoy = \App\Models\Venta::whereDate('fecha', today())->count();
        $ingresosHoy = (float) \App\Models\Venta::whereDate('fecha', today())->sum('total');
        
        // Valor total del inventario
        $valorInventario = Producto::join('lotes', 'productos.id', '=', 'lotes.producto_id')
            ->where('lotes.stock', '>', 0)
            ->selectRaw('SUM(productos.precio * lotes.stock) as valor_total')
            ->value('valor_total') ?? 0;
            
        // Estadísticas de la semana
        $ventasSemana = \App\Models\Venta::whereBetween('fecha', [now()->startOfWeek(), now()->endOfWeek()])->count();
        $ingresosSemana = (float) \App\Models\Venta::whereBetween('fecha', [now()->startOfWeek(), now()->endOfWeek()])->sum('total');
        
        // Estadísticas del mes
        $ventasMes = \App\Models\Venta::whereMonth('fecha', now()->month)
            ->whereYear('fecha', now()->year)
            ->count();
        $ingresosMes = (float) \App\Models\Venta::whereMonth('fecha', now()->month)
            ->whereYear('fecha', now()->year)
            ->sum('total');

        $resumen = [
            // Básicos
            'total_productos' => $totalProductos,
            'total_categorias' => $totalCategorias,
            'total_proveedores' => $totalProveedores,
            'total_lotes' => $totalLotes,
            
            // Alertas
            'productos_sin_stock' => $productosSinStock,
            'productos_por_vencer' => $productosPorVencer,
            
            // Ventas diarias
            'ventas_hoy' => $ventasHoy,
            'ingresos_hoy' => $ingresosHoy,
            
            // Ventas semanales
            'ventas_semana' => $ventasSemana,
            'ingresos_semana' => $ingresosSemana,
            
            // Ventas mensuales
            'ventas_mes' => $ventasMes,
            'ingresos_mes' => $ingresosMes,
            
            // Inventario
            'valor_inventario_total' => (float) $valorInventario,
            
            // Metadata
            'fecha_actualizacion' => now()->toISOString(),
        ];

        return response()->json($resumen);
    }

    // Configuración para el frontend
    public function appConfig()
    {
        $config = [
            'categorias' => \App\Models\Categoria::select('id', 'nombre')->get(),
            'proveedores' => \App\Models\Proveedor::select('id', 'nombre')->get(),
            'configuracion' => [
                'stock_minimo_default' => 10,
                'dias_alerta_vencimiento' => 15,
                'moneda' => 'MXN',
                'paginacion_default' => 15
            ],
            'version_api' => '1.0.0'
        ];

        return response()->json($config);
    }
}
