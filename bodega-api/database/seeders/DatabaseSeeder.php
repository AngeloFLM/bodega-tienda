<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Categoria;
use App\Models\Proveedor;
use App\Models\Producto;
use App\Models\Lote;
use App\Models\Venta;
use App\Models\DetalleVenta;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Crear categorías
        $categorias = [
            ['nombre' => 'Bebidas'],
            ['nombre' => 'Lácteos'],
            ['nombre' => 'Carnes'],
            ['nombre' => 'Panadería'],
            ['nombre' => 'Limpieza'],
            ['nombre' => 'Snacks'],
        ];

        foreach ($categorias as $categoria) {
            Categoria::create($categoria);
        }

        // Crear proveedores
        $proveedores = [
            ['nombre' => 'Coca Cola Company', 'contacto' => 'ventas@cocacola.com'],
            ['nombre' => 'Lácteos San Pedro', 'contacto' => '555-1234'],
            ['nombre' => 'Carnicería El Buen Corte', 'contacto' => 'pedidos@buencorte.com'],
            ['nombre' => 'Panadería Artesanal', 'contacto' => '555-5678'],
            ['nombre' => 'Productos de Limpieza SA', 'contacto' => 'info@limpiezasa.com'],
        ];

        foreach ($proveedores as $proveedor) {
            Proveedor::create($proveedor);
        }

        // Crear productos
        $productos = [
            ['nombre' => 'Coca Cola 500ml', 'categoria_id' => 1, 'precio' => 12.50, 'proveedor_id' => 1],
            ['nombre' => 'Pepsi 500ml', 'categoria_id' => 1, 'precio' => 11.00, 'proveedor_id' => 1],
            ['nombre' => 'Leche Entera 1L', 'categoria_id' => 2, 'precio' => 18.00, 'proveedor_id' => 2],
            ['nombre' => 'Yogurt Natural', 'categoria_id' => 2, 'precio' => 8.50, 'proveedor_id' => 2],
            ['nombre' => 'Carne de Res 1kg', 'categoria_id' => 3, 'precio' => 85.00, 'proveedor_id' => 3],
            ['nombre' => 'Pollo Entero', 'categoria_id' => 3, 'precio' => 45.00, 'proveedor_id' => 3],
            ['nombre' => 'Pan Integral', 'categoria_id' => 4, 'precio' => 25.00, 'proveedor_id' => 4],
            ['nombre' => 'Detergente 1L', 'categoria_id' => 5, 'precio' => 32.00, 'proveedor_id' => 5],
            ['nombre' => 'Papas Fritas', 'categoria_id' => 6, 'precio' => 15.50, 'proveedor_id' => null],
            ['nombre' => 'Galletas de Chocolate', 'categoria_id' => 6, 'precio' => 22.00, 'proveedor_id' => null],
        ];

        foreach ($productos as $producto) {
            Producto::create($producto);
        }

        // Crear lotes con diferentes fechas de vencimiento
        $lotes = [
            ['producto_id' => 1, 'stock' => 50, 'fecha_vencimiento' => '2025-12-15'],
            ['producto_id' => 1, 'stock' => 30, 'fecha_vencimiento' => '2025-11-20'],
            ['producto_id' => 2, 'stock' => 25, 'fecha_vencimiento' => '2025-12-10'],
            ['producto_id' => 3, 'stock' => 15, 'fecha_vencimiento' => '2025-10-05'], // Próximo a vencer
            ['producto_id' => 3, 'stock' => 40, 'fecha_vencimiento' => '2025-10-15'],
            ['producto_id' => 4, 'stock' => 20, 'fecha_vencimiento' => '2025-10-08'],
            ['producto_id' => 5, 'stock' => 8, 'fecha_vencimiento' => '2025-10-20'],
            ['producto_id' => 6, 'stock' => 12, 'fecha_vencimiento' => '2025-10-18'],
            ['producto_id' => 7, 'stock' => 30, 'fecha_vencimiento' => '2025-10-06'], // Próximo a vencer
            ['producto_id' => 8, 'stock' => 25, 'fecha_vencimiento' => '2026-01-15'],
            ['producto_id' => 9, 'stock' => 5, 'fecha_vencimiento' => '2025-11-30'], // Stock bajo
            ['producto_id' => 10, 'stock' => 35, 'fecha_vencimiento' => '2025-12-25'],
        ];

        foreach ($lotes as $lote) {
            Lote::create($lote);
        }

        echo "✅ Datos de ejemplo creados exitosamente!\n";
        echo "📊 Categorías: " . Categoria::count() . "\n";
        echo "🏪 Proveedores: " . Proveedor::count() . "\n";
        echo "📦 Productos: " . Producto::count() . "\n";
        echo "📋 Lotes: " . Lote::count() . "\n";
    }
}
