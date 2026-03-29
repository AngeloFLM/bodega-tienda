<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('productos')) {
            Schema::table('productos', function (Blueprint $table) {
                if (!Schema::hasColumn('productos', 'codigo_interno')) {
                    $table->string('codigo_interno', 50)->nullable()->after('nombre');
                    $table->index('codigo_interno');
                }

                if (!Schema::hasColumn('productos', 'codigo_barras')) {
                    $table->string('codigo_barras', 100)->nullable()->after('codigo_interno');
                    $table->index('codigo_barras');
                }

                if (!Schema::hasColumn('productos', 'unidad_medida')) {
                    $table->string('unidad_medida', 20)->default('unidad')->after('precio');
                }

                if (!Schema::hasColumn('productos', 'stock_minimo')) {
                    $table->unsignedInteger('stock_minimo')->default(10)->after('unidad_medida');
                }

                if (!Schema::hasColumn('productos', 'activo')) {
                    $table->boolean('activo')->default(true)->after('stock_minimo');
                }
            });
        }

        if (Schema::hasTable('lotes')) {
            Schema::table('lotes', function (Blueprint $table) {
                if (!Schema::hasColumn('lotes', 'codigo_lote')) {
                    $table->string('codigo_lote', 80)->nullable()->after('producto_id');
                    $table->index('codigo_lote');
                }

                if (!Schema::hasColumn('lotes', 'fecha_ingreso')) {
                    $table->date('fecha_ingreso')->nullable()->after('stock');
                }

                if (!Schema::hasColumn('lotes', 'stock_inicial')) {
                    $table->unsignedInteger('stock_inicial')->nullable()->after('fecha_ingreso');
                }

                if (!Schema::hasColumn('lotes', 'costo_unitario')) {
                    $table->decimal('costo_unitario', 10, 2)->nullable()->after('stock_inicial');
                }

                if (!Schema::hasColumn('lotes', 'estado')) {
                    $table->string('estado', 20)->default('vigente')->after('fecha_vencimiento');
                    $table->index('estado');
                }
            });

            if (Schema::hasColumn('lotes', 'stock_inicial')) {
                DB::table('lotes')
                    ->whereNull('stock_inicial')
                    ->update(['stock_inicial' => DB::raw('stock')]);
            }
        }

        if (Schema::hasTable('ventas')) {
            Schema::table('ventas', function (Blueprint $table) {
                if (!Schema::hasColumn('ventas', 'subtotal')) {
                    $table->decimal('subtotal', 10, 2)->default(0)->after('fecha');
                }

                if (!Schema::hasColumn('ventas', 'descuento_total')) {
                    $table->decimal('descuento_total', 10, 2)->default(0)->after('subtotal');
                }

                if (!Schema::hasColumn('ventas', 'impuesto_total')) {
                    $table->decimal('impuesto_total', 10, 2)->default(0)->after('descuento_total');
                }

                if (!Schema::hasColumn('ventas', 'estado')) {
                    $table->string('estado', 20)->default('confirmada')->after('total');
                    $table->index('estado');
                }

                if (!Schema::hasColumn('ventas', 'metodo_pago')) {
                    $table->string('metodo_pago', 30)->nullable()->after('estado');
                }

                if (!Schema::hasColumn('ventas', 'observaciones')) {
                    $table->text('observaciones')->nullable()->after('metodo_pago');
                }
            });

            DB::table('ventas')
                ->where('subtotal', 0)
                ->update(['subtotal' => DB::raw('total')]);
        }

        if (Schema::hasTable('detalle_ventas')) {
            Schema::table('detalle_ventas', function (Blueprint $table) {
                if (!Schema::hasColumn('detalle_ventas', 'subtotal_linea')) {
                    $table->decimal('subtotal_linea', 10, 2)->default(0)->after('precio_unitario');
                }

                if (!Schema::hasColumn('detalle_ventas', 'descuento_linea')) {
                    $table->decimal('descuento_linea', 10, 2)->default(0)->after('subtotal_linea');
                }

                if (!Schema::hasColumn('detalle_ventas', 'impuesto_linea')) {
                    $table->decimal('impuesto_linea', 10, 2)->default(0)->after('descuento_linea');
                }
            });

            DB::table('detalle_ventas')
                ->where('subtotal_linea', 0)
                ->update(['subtotal_linea' => DB::raw('cantidad * precio_unitario')]);
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('detalle_ventas')) {
            Schema::table('detalle_ventas', function (Blueprint $table) {
                foreach (['subtotal_linea', 'descuento_linea', 'impuesto_linea'] as $column) {
                    if (Schema::hasColumn('detalle_ventas', $column)) {
                        $table->dropColumn($column);
                    }
                }
            });
        }

        if (Schema::hasTable('ventas')) {
            Schema::table('ventas', function (Blueprint $table) {
                foreach (['subtotal', 'descuento_total', 'impuesto_total', 'estado', 'metodo_pago', 'observaciones'] as $column) {
                    if (Schema::hasColumn('ventas', $column)) {
                        $table->dropColumn($column);
                    }
                }
            });
        }

        if (Schema::hasTable('lotes')) {
            Schema::table('lotes', function (Blueprint $table) {
                foreach (['codigo_lote', 'fecha_ingreso', 'stock_inicial', 'costo_unitario', 'estado'] as $column) {
                    if (Schema::hasColumn('lotes', $column)) {
                        $table->dropColumn($column);
                    }
                }
            });
        }

        if (Schema::hasTable('productos')) {
            Schema::table('productos', function (Blueprint $table) {
                foreach (['codigo_interno', 'codigo_barras', 'unidad_medida', 'stock_minimo', 'activo'] as $column) {
                    if (Schema::hasColumn('productos', $column)) {
                        $table->dropColumn($column);
                    }
                }
            });
        }
    }
};