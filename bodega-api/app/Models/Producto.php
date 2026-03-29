<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Producto extends Model
{
    protected $table = 'productos';
    protected $fillable = [
        'nombre',
        'codigo_interno',
        'codigo_barras',
        'categoria_id',
        'precio',
        'unidad_medida',
        'stock_minimo',
        'activo',
        'proveedor_id',
    ];
    public $timestamps = false;

    public function lotes()
    {
        return $this->hasMany(Lote::class, 'producto_id');
    }

    public function proveedor()
    {
        return $this->belongsTo(Proveedor::class, 'proveedor_id');
    }

    public function categoria()
    {
        return $this->belongsTo(Categoria::class, 'categoria_id');
    }

    public function historialPrecios()
    {
        return $this->hasMany(HistorialPrecio::class, 'producto_id');
    }

    public function movimientosInventario()
    {
        return $this->hasMany(MovimientoInventario::class, 'producto_id');
    }
}
