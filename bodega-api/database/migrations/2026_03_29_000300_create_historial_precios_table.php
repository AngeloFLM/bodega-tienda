<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('historial_precios')) {
            Schema::create('historial_precios', function (Blueprint $table) {
                $table->id();
                $table->integer('producto_id');
                $table->decimal('precio_anterior', 10, 2)->nullable();
                $table->decimal('precio_nuevo', 10, 2);
                $table->string('motivo', 150)->nullable();
                $table->text('observaciones')->nullable();
                $table->timestamp('fecha_cambio')->useCurrent();
                $table->unsignedBigInteger('user_id')->nullable();

                $table->index(['producto_id', 'fecha_cambio']);
                $table->foreign('producto_id')->references('id')->on('productos')->cascadeOnDelete();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('historial_precios');
    }
};