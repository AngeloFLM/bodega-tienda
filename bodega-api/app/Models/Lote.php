<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lote extends Model
{
    protected $table = 'lotes';
    protected $fillable = [
        'producto_id',
        'codigo_lote',
        'stock',
        'fecha_ingreso',
        'stock_inicial',
        'costo_unitario',
        'fecha_vencimiento',
        'estado',
    ];
    public $timestamps = false;

    public function producto()
    {
        return $this->belongsTo(Producto::class, 'producto_id');
    }

    public function movimientosInventario()
    {
        return $this->hasMany(MovimientoInventario::class, 'lote_id');
    }
}
