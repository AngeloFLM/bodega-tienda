<?php
namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\MovimientoInventario;
use App\Models\Venta;
use App\Models\DetalleVenta;
use App\Models\Producto;
use App\Models\Lote;

class VentaController extends Controller
{
    public function store(Request $request)
    {
        $v = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.producto_id' => 'required|integer|exists:productos,id',
            'items.*.cantidad' => 'required|integer|min:1',
            'metodo_pago' => 'nullable|string|max:30',
            'observaciones' => 'nullable|string'
        ]);

        try {
            DB::beginTransaction();

            $venta = Venta::create([
                'fecha' => now()->toDateTimeString(),
                'subtotal' => 0,
                'descuento_total' => 0,
                'impuesto_total' => 0,
                'total' => 0,
                'estado' => 'confirmada',
                'metodo_pago' => $v['metodo_pago'] ?? null,
                'observaciones' => $v['observaciones'] ?? null,
            ]);
            $total = 0;

            foreach ($v['items'] as $item) {
                $producto = Producto::find($item['producto_id']);
                if (!$producto) throw new \Exception("Producto {$item['producto_id']} no existe");

                $restante = $item['cantidad'];

                // Obtener lotes disponibles ordenados por fecha_vencimiento asc (FEFO)
                $lotes = Lote::where('producto_id', $producto->id)
                    ->where('stock', '>', 0)
                    ->orderBy('fecha_vencimiento', 'asc')
                    ->lockForUpdate()
                    ->get();

                foreach ($lotes as $lote) {
                    if ($restante <= 0) break;
                    $tomar = min($lote->stock, $restante);

                    // crear detalle
                    DetalleVenta::create([
                        'venta_id' => $venta->id,
                        'lote_id' => $lote->id,
                        'cantidad' => $tomar,
                        'precio_unitario' => $producto->precio,
                        'subtotal_linea' => $tomar * $producto->precio,
                        'descuento_linea' => 0,
                        'impuesto_linea' => 0,
                    ]);

                    // descontar stock
                    $lote->stock -= $tomar;
                    $lote->save();

                    $subtotal = $tomar * $producto->precio;
                    $total += $subtotal;
                    $restante -= $tomar;

                    MovimientoInventario::create([
                        'producto_id' => $producto->id,
                        'lote_id' => $lote->id,
                        'tipo_movimiento' => 'venta',
                        'cantidad' => $tomar,
                        'costo_unitario' => $lote->costo_unitario,
                        'referencia_tipo' => 'venta',
                        'referencia_id' => $venta->id,
                        'observacion' => 'Salida por venta',
                    ]);
                }

                if ($restante > 0) {
                    throw new \Exception("Stock insuficiente para producto {$producto->nombre}. Faltan {$restante}");
                }
            }

            // actualizar total
            $venta->subtotal = $total;
            $venta->total = $total;
            $venta->save();

            DB::commit();
            return response()->json($venta->load('detalles'), 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }

    // listar ventas
    public function index(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        $ventas = Venta::with('detalles.lote.producto')->orderBy('fecha','desc')->paginate($perPage);
        return response()->json($ventas);
    }

    public function show($id)
    {
        $venta = Venta::with('detalles.lote.producto')->find($id);
        
        if (!$venta) {
            return response()->json(['message' => 'Venta no encontrada'], 404);
        }

        return response()->json($venta);
    }

    public function destroy($id)
    {
        $venta = Venta::with('detalles')->find($id);
        
        if (!$venta) {
            return response()->json(['message' => 'Venta no encontrada'], 404);
        }

        try {
            DB::beginTransaction();

            // Restaurar stock de los lotes
            foreach ($venta->detalles as $detalle) {
                $lote = Lote::find($detalle->lote_id);
                if ($lote) {
                    $lote->stock += $detalle->cantidad;
                    $lote->save();

                    MovimientoInventario::create([
                        'producto_id' => $lote->producto_id,
                        'lote_id' => $lote->id,
                        'tipo_movimiento' => 'devolucion',
                        'cantidad' => $detalle->cantidad,
                        'costo_unitario' => $lote->costo_unitario,
                        'referencia_tipo' => 'venta_eliminada',
                        'referencia_id' => $venta->id,
                        'observacion' => 'Restauracion de stock por eliminacion de venta',
                    ]);
                }
            }

            // Eliminar detalles y venta
            $venta->detalles()->delete();
            $venta->delete();

            DB::commit();
            return response()->json(['message' => 'Venta eliminada y stock restaurado']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Error al eliminar la venta: ' . $e->getMessage()], 400);
        }
    }

    public function estadisticas(Request $request)
    {
        $dias = (int) $request->query('dias', 30);
        $fechaInicio = now()->subDays($dias)->startOfDay();

        $estadisticas = [
            'ventas_periodo' => Venta::where('fecha', '>=', $fechaInicio)->count(),
            'total_vendido' => Venta::where('fecha', '>=', $fechaInicio)->sum('total'),
            'venta_promedio' => Venta::where('fecha', '>=', $fechaInicio)->avg('total'),
            'productos_mas_vendidos' => DB::table('detalle_ventas')
                ->join('ventas', 'detalle_ventas.venta_id', '=', 'ventas.id')
                ->join('lotes', 'detalle_ventas.lote_id', '=', 'lotes.id')
                ->join('productos', 'lotes.producto_id', '=', 'productos.id')
                ->where('ventas.fecha', '>=', $fechaInicio)
                ->select('productos.nombre', DB::raw('SUM(detalle_ventas.cantidad) as total_vendido'))
                ->groupBy('productos.id', 'productos.nombre')
                ->orderBy('total_vendido', 'desc')
                ->limit(5)
                ->get()
        ];

        return response()->json($estadisticas);
    }
}
