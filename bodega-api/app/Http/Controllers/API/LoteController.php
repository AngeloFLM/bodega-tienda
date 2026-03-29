<?php
namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Lote;
use App\Models\Producto;

class LoteController extends Controller
{
    public function store(Request $request)
    {
        $v = $request->validate([
            'producto_id' => 'required|integer',
            'stock' => 'required|integer|min:0',
            'fecha_vencimiento' => 'required|date'
        ]);

        if (!Producto::find($v['producto_id'])) {
            return response()->json(['message' => 'Producto no existe'], 404);
        }

        $lote = Lote::create($v);
        return response()->json($lote, 201);
    }

    public function update(Request $request, $id)
    {
        $lote = Lote::find($id);
        if (!$lote) return response()->json(['message'=>'No encontrado'], 404);

        $v = $request->validate([
            'stock' => 'sometimes|required|integer|min:0',
            'fecha_vencimiento' => 'sometimes|required|date'
        ]);

        $lote->update($v);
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
