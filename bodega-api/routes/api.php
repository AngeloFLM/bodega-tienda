<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\ProductoController;
use App\Http\Controllers\API\LoteController;
use App\Http\Controllers\API\VentaController;
use App\Http\Controllers\API\ProveedorController;
use App\Http\Controllers\API\CategoriaController;

Route::get('productos/search', [ProductoController::class, 'search']);
Route::get('productos/expiring', [ProductoController::class, 'expiring']);
Route::get('productos/low-stock', [ProductoController::class, 'lowStock']);
Route::get('productos/{id}/historial-precios', [ProductoController::class, 'historialPrecios']);
Route::apiResource('productos', ProductoController::class);
Route::apiResource('lotes', LoteController::class)->only(['index','store','show','update','destroy']);
Route::get('ventas/estadisticas', [VentaController::class, 'estadisticas']);
Route::apiResource('ventas', VentaController::class)->only(['index','store','show','destroy']);
Route::apiResource('proveedores', ProveedorController::class);
Route::apiResource('categorias', CategoriaController::class);

// Rutas para reportes y dashboard
Route::get('dashboard/resumen', [ProductoController::class, 'dashboardResumen']);
Route::get('config/app', [ProductoController::class, 'appConfig']);
