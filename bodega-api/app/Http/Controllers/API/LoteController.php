<?php
namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Lote;
use App\Models\MovimientoInventario;
use App\Models\Producto;

class LoteController extends Controller
{
    public function store(Request $request)
    {
        $v = $request->validate([
            'producto_id' => 'required|integer|exists:productos,id',
            'codigo_lote' => 'nullable|string|max:80',
            'stock' => 'required|integer|min:0',
            'fecha_ingreso' => 'nullable|date',
            'stock_inicial' => 'nullable|integer|min:0',
            'costo_unitario' => 'nullable|numeric|min:0',
            'fecha_vencimiento' => 'required|date',
            'estado' => 'nullable|string|in:vigente,agotado,vencido'
        ]);

        $lote = Lote::create([
            'producto_id' => $v['producto_id'],
            'codigo_lote' => $v['codigo_lote'] ?? null,
            'stock' => $v['stock'],
            'fecha_ingreso' => $v['fecha_ingreso'] ?? null,
            'stock_inicial' => $v['stock_inicial'] ?? $v['stock'],
            'costo_unitario' => $v['costo_unitario'] ?? null,
            'fecha_vencimiento' => $v['fecha_vencimiento'],
            'estado' => $v['estado'] ?? 'vigente',
        ]);

        MovimientoInventario::create([
            'producto_id' => $lote->producto_id,
            'lote_id' => $lote->id,
            'tipo_movimiento' => 'entrada',
            'cantidad' => $lote->stock,
            'costo_unitario' => $lote->costo_unitario,
            'referencia_tipo' => 'lote_creado',
            'referencia_id' => $lote->id,
            'observacion' => 'Entrada registrada al crear lote',
        ]);

        return response()->json($lote, 201);
    }

    public function update(Request $request, $id)
    {
        $lote = Lote::find($id);
        if (!$lote) return response()->json(['message'=>'No encontrado'], 404);

        $v = $request->validate([
            'codigo_lote' => 'sometimes|nullable|string|max:80',
            'stock' => 'sometimes|required|integer|min:0',
            'fecha_ingreso' => 'sometimes|nullable|date',
            'stock_inicial' => 'sometimes|nullable|integer|min:0',
            'costo_unitario' => 'sometimes|nullable|numeric|min:0',
            'fecha_vencimiento' => 'sometimes|required|date',
            'estado' => 'sometimes|nullable|string|in:vigente,agotado,vencido'
        ]);

        $stockAnterior = $lote->stock;
        $lote->update($v);

        if (array_key_exists('stock', $v) && $stockAnterior !== (int) $v['stock']) {
            MovimientoInventario::create([
                'producto_id' => $lote->producto_id,
                'lote_id' => $lote->id,
                'tipo_movimiento' => 'ajuste',
                'cantidad' => abs($stockAnterior - (int) $v['stock']),
                'costo_unitario' => $lote->costo_unitario,
                'referencia_tipo' => 'lote_actualizado',
                'referencia_id' => $lote->id,
                'observacion' => "Ajuste manual de stock de {$stockAnterior} a {$v['stock']}",
            ]);
        }

        return response()->json($lote);
    }

    public function index(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        $lotes = Lote::with('producto')->paginate($perPage);
        return response()->json($lotes);
    }

    public function show($id)
    {
        $lote = Lote::with('producto')->find($id);
        
        if (!$lote) {
            return response()->json(['message' => 'Lote no encontrado'], 404);
        }

        return response()->json($lote);
    }

    public function destroy($id)
    {
        $lote = Lote::find($id);
        
        if (!$lote) {
            return response()->json(['message' => 'Lote no encontrado'], 404);
        }

        $lote->delete();
        return response()->json(['message' => 'Lote eliminado correctamente']);
    }
}
