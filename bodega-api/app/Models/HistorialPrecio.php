<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HistorialPrecio extends Model
{
    protected $table = 'historial_precios';

    protected $fillable = [
        'producto_id',
        'precio_anterior',
        'precio_nuevo',
        'motivo',
        'observaciones',
        'fecha_cambio',
        'user_id',
    ];

    public $timestamps = false;

    public function producto()
    {
        return $this->belongsTo(Producto::class, 'producto_id');
    }
}