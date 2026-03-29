<?php
namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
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
        $p = Producto::with(['lotes', 'proveedor', 'categoria'])->find($id);
        if (!$p) return response()->json(['message'=>'Producto no encontrado'], 404);
        return response()->json($p);
    }

    public function store(Request $request)
    {
        // Debug: Log datos recibidos
        \Illuminate\Support\Facades\Log::info('Datos recibidos para crear producto:', $request->all());
        
        $v = $request->validate([
            'nombre' => 'required|string|max:150',
            'categoria_id' => 'required|integer',
            'precio' => 'required|numeric',
            'proveedor_id' => 'nullable|integer',
            'lotes' => 'array',
            'lotes.*.stock' => 'required_with:lotes|integer|min:1',
            'lotes.*.fecha_vencimiento' => 'required_with:lotes|date'
        ]);

        // Crear el producto
        $producto = Producto::create([
            'nombre' => $v['nombre'],
            'categoria_id' => $v['categoria_id'],
            'precio' => $v['precio'],
            'proveedor_id' => $v['proveedor_id']
        ]);

        // Crear los lotes si existen
        if (isset($v['lotes']) && count($v['lotes']) > 0) {
            foreach ($v['lotes'] as $loteData) {
                \App\Models\Lote::create([
                    'producto_id' => $producto->id,
                    'stock' => $loteData['stock'],
                    'fecha_vencimiento' => $loteData['fecha_vencimiento']
                ]);
            }
        }

        // Recargar el producto con sus lotes para devolver datos completos
        $producto = Producto::with(['lotes', 'proveedor', 'categoria'])->find($producto->id);
        
        return response()->json($producto, 201);
    }

    public function update(Request $request, $id)
    {
        $producto = Producto::find($id);
        if (!$producto) return response()->json(['message'=>'No encontrado'], 404);

        $v = $request->validate([
            'nombre' => 'sometimes|required|string|max:150',
            'categoria_id' => 'sometimes|required|integer',
            'precio' => 'sometimes|required|numeric',
            'proveedor_id' => 'nullable|integer',
            'lotes' => 'array',
            'lotes.*.stock' => 'required_with:lotes|integer|min:1',
            'lotes.*.fecha_vencimiento' => 'required_with:lotes|date',
            'lotes.*.id' => 'sometimes|integer|exists:lotes,id'
        ]);

        // Actualizar datos básicos del producto
        $producto->update([
            'nombre' => $v['nombre'] ?? $producto->nombre,
            'categoria_id' => $v['categoria_id'] ?? $producto->categoria_id,
            'precio' => $v['precio'] ?? $producto->precio,
            'proveedor_id' => $v['proveedor_id'] ?? $producto->proveedor_id
        ]);

        // Actualizar lotes si se enviaron
        if (isset($v['lotes'])) {
            // Obtener IDs de lotes que se mantienen/actualizan
            $lotesActualizados = [];
            
            foreach ($v['lotes'] as $loteData) {
                if (isset($loteData['id'])) {
                    // Actualizar lote existente
                    $lote = \App\Models\Lote::where('id', $loteData['id'])
                                           ->where('producto_id', $producto->id)
                                           ->first();
                    if ($lote) {
                        $lote->update([
                            'stock' => $loteData['stock'],
                            'fecha_vencimiento' => $loteData['fecha_vencimiento']
                        ]);
                        $lotesActualizados[] = $lote->id;
                    }
                } else {
                    // Crear nuevo lote
                    $nuevoLote = \App\Models\Lote::create([
                        'producto_id' => $producto->id,
                        'stock' => $loteData['stock'],
                        'fecha_vencimiento' => $loteData['fecha_vencimiento']
                    ]);
                    $lotesActualizados[] = $nuevoLote->id;
                }
            }

            // Eliminar lotes que ya no están en la lista (opcional - comentado por seguridad)
            // \App\Models\Lote::where('producto_id', $producto->id)
            //                 ->whereNotIn('id', $lotesActualizados)
            //                 ->delete();
        }

        // Recargar el producto con sus lotes actualizados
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

        if ($q) $query->where('nombre', 'like', "%$q%");
        if ($cat) $query->where('categoria_id', $cat);
        if ($proveedor) $query->where('proveedor_id', $proveedor);

        // Opción para obtener todos los resultados o paginados
        if ($request->query('all') === 'true') {
            return response()->json($query->get());
        }

        return response()->json($query->paginate($perPage));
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
