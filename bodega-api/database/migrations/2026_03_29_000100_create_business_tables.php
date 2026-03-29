<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('categorias')) {
            Schema::create('categorias', function (Blueprint $table) {
                $table->integer('id', true);
                $table->string('nombre', 100);
            });
        }

        if (!Schema::hasTable('proveedores')) {
            Schema::create('proveedores', function (Blueprint $table) {
                $table->integer('id', true);
                $table->string('nombre', 100);
                $table->string('contacto', 100)->nullable();
            });
        }

        if (!Schema::hasTable('productos')) {
            Schema::create('productos', function (Blueprint $table) {
                $table->integer('id', true);
                $table->string('nombre', 150);
                $table->integer('categoria_id');
                $table->decimal('precio', 10, 2);
                $table->integer('proveedor_id')->nullable();

                $table->foreign('categoria_id')->references('id')->on('categorias');
                $table->foreign('proveedor_id')->references('id')->on('proveedores');
            });
        }

        if (!Schema::hasTable('lotes')) {
            Schema::create('lotes', function (Blueprint $table) {
                $table->integer('id', true);
                $table->integer('producto_id');
                $table->integer('stock');
                $table->date('fecha_vencimiento');

                $table->foreign('producto_id')->references('id')->on('productos');
            });
        }

        if (!Schema::hasTable('ventas')) {
            Schema::create('ventas', function (Blueprint $table) {
                $table->integer('id', true);
                $table->dateTime('fecha')->useCurrent();
                $table->decimal('total', 10, 2);
            });
        }

        if (!Schema::hasTable('detalle_ventas')) {
            Schema::create('detalle_ventas', function (Blueprint $table) {
                $table->integer('id', true);
                $table->integer('venta_id');
                $table->integer('lote_id');
                $table->integer('cantidad');
                $table->decimal('precio_unitario', 10, 2);

                $table->foreign('venta_id')->references('id')->on('ventas');
                $table->foreign('lote_id')->references('id')->on('lotes');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('detalle_ventas');
        Schema::dropIfExists('ventas');
        Schema::dropIfExists('lotes');
        Schema::dropIfExists('productos');
        Schema::dropIfExists('proveedores');
        Schema::dropIfExists('categorias');
    }
};