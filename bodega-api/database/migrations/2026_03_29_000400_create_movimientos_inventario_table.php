<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('movimientos_inventario')) {
            Schema::create('movimientos_inventario', function (Blueprint $table) {
                $table->id();
                $table->integer('producto_id');
                $table->integer('lote_id')->nullable();
                $table->string('tipo_movimiento', 30);
                $table->unsignedInteger('cantidad');
                $table->decimal('costo_unitario', 10, 2)->nullable();
                $table->string('referencia_tipo', 50)->nullable();
                $table->unsignedBigInteger('referencia_id')->nullable();
                $table->text('observacion')->nullable();
                $table->timestamp('fecha_movimiento')->useCurrent();
                $table->unsignedBigInteger('user_id')->nullable();

                $table->index(['producto_id', 'fecha_movimiento']);
                $table->index(['tipo_movimiento', 'fecha_movimiento']);
                $table->foreign('producto_id')->references('id')->on('productos')->cascadeOnDelete();
                $table->foreign('lote_id')->references('id')->on('lotes')->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('movimientos_inventario');
    }
};