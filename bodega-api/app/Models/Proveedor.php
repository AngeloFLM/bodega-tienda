<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Proveedor extends Model
{
    protected $table = 'proveedores';
    protected $fillable = ['nombre', 'contacto'];
    public $timestamps = false;

    public function productos()
    {
        return $this->hasMany(Producto::class, 'proveedor_id');
    }
}
