# Proyecto Bodega Tienda

Aplicación para la gestión operativa de una tienda familiar, enfocada en inventario, control de vencimientos y actualización rápida de precios.

## Objetivo principal

Centralizar el flujo de entrada y salida de productos para:
- Reducir pérdidas por productos vencidos.
- Mantener precios actualizados de forma ágil.
- Consultar información de inventario y precios rápidamente.
- Mejorar el seguimiento diario de la operación.

## Contexto de uso

Este sistema está pensado para uso interno de un grupo familiar. Aunque no nació como producto público, se busca elevar su nivel técnico para que sea más profesional, mantenible y escalable.

## Estructura del repositorio

- bodega-api: API en Laravel.
- bodega-frontend: Frontend en React + Vite.

## Flujo de ramas

- main: rama estable orientada a producción.
- develop: rama de trabajo e integración de nuevas mejoras.
- feature/*: ramas para funcionalidades específicas.

Flujo recomendado:
1. Crear rama desde develop.
2. Implementar cambios y validar localmente.
3. Subir rama feature y abrir Pull Request hacia develop.
4. Cuando esté validado, promover cambios de develop a main.

## Puesta en marcha rápida

### Backend (Laravel)

1. Ir a la carpeta bodega-api.
2. Instalar dependencias con Composer.
3. Copiar .env.example a .env y configurar base de datos.
4. Ejecutar migraciones.
5. Levantar servidor local.

Comandos de referencia:

```bash
cd bodega-api
composer install
php artisan key:generate
php artisan migrate
php artisan serve
```

### Frontend (React + Vite)

1. Ir a la carpeta bodega-frontend.
2. Instalar dependencias.
3. Ejecutar entorno de desarrollo.

Comandos de referencia:

```bash
cd bodega-frontend
npm install
npm run dev
```

## Prioridades funcionales actuales

1. Gestión completa de productos y lotes.
2. Seguimiento de fechas de vencimiento con alertas.
3. Registro de ventas y salida de inventario.
4. Consulta rápida de precios.
5. Actualización frecuente de precios volátiles.

## Mejoras técnicas propuestas

- Incorporar autenticación/autorización para uso interno seguro.
- Fortalecer validaciones de datos y consistencia de negocio.
- Incrementar cobertura de pruebas (backend y frontend).
- Estandarizar documentación de cambios y requerimientos.

## Documentación de seguimiento

Para registrar necesidades, avances y nuevos requerimientos, revisar:
- NECESIDADES_Y_AVANCES.md
