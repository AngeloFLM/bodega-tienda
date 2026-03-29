# 📦 API de Bodega - Documentación

## 🚀 Descripción
API REST para sistema de gestión de bodega/inventario desarrollada en Laravel 11. Maneja productos, categorías, proveedores, lotes y ventas con control automático de stock.

## 🔧 Configuración

### Requisitos
- PHP 8.2+
- MySQL 5.7+
- Composer
- XAMPP o servidor similar

### Instalación
```bash
# Clonar repositorio
git clone <tu-repo>
cd bodega-api

# Instalar dependencias
composer install

# Configurar base de datos en .env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3307
DB_DATABASE=tienda_p
DB_USERNAME=root
DB_PASSWORD=

# Generar clave de aplicación
php artisan key:generate

# Poblar base de datos con datos de ejemplo
php artisan db:seed

# Iniciar servidor
php artisan serve
```

## 📋 Endpoints de la API

### Base URL: `http://127.0.0.1:8000/api`

---

## 🏷️ Productos

### GET `/productos`
Listar productos con paginación
```
Query params:
- per_page: número de elementos por página (default: 15)
- page: página actual
```

### POST `/productos`
Crear producto
```json
{
    "nombre": "Producto ejemplo",
    "categoria_id": 1,
    "precio": 25.50,
    "proveedor_id": 1  // opcional
}
```

### GET `/productos/{id}`
Obtener producto específico

### PUT `/productos/{id}`
Actualizar producto
```json
{
    "nombre": "Nuevo nombre",
    "precio": 30.00
}
```

### DELETE `/productos/{id}`
Eliminar producto

### GET `/productos/search`
Buscar productos
```
Query params:
- q: búsqueda por nombre
- categoria_id: filtrar por categoría
- proveedor_id: filtrar por proveedor
- per_page: elementos por página
- all: true para obtener todos sin paginación
```

### GET `/productos/expiring`
Productos próximos a vencer
```
Query params:
- days: días de alerta (default: 15)
```

### GET `/productos/low-stock`
Productos con stock bajo
```
Query params:
- min: stock mínimo (default: 10)
```

---

## 📦 Lotes

### GET `/lotes`
Listar lotes con paginación

### POST `/lotes`
Crear lote
```json
{
    "producto_id": 1,
    "stock": 50,
    "fecha_vencimiento": "2025-12-31"
}
```

### GET `/lotes/{id}`
Obtener lote específico

### PUT `/lotes/{id}`
Actualizar lote
```json
{
    "stock": 45,
    "fecha_vencimiento": "2025-12-25"
}
```

### DELETE `/lotes/{id}`
Eliminar lote

---

## 💰 Ventas

### GET `/ventas`
Listar ventas con paginación

### POST `/ventas`
Crear venta (manejo automático de stock FEFO)
```json
{
    "items": [
        {
            "producto_id": 1,
            "cantidad": 5
        },
        {
            "producto_id": 2,
            "cantidad": 2
        }
    ]
}
```

### GET `/ventas/{id}`
Obtener venta específica

### DELETE `/ventas/{id}`
Eliminar venta (restaura stock automáticamente)

### GET `/ventas/estadisticas`
Estadísticas de ventas
```
Query params:
- dias: período de análisis (default: 30)
```

**Respuesta:**
```json
{
    "ventas_periodo": 10,
    "total_vendido": 1250.50,
    "venta_promedio": 125.05,
    "productos_mas_vendidos": [...]
}
```

---

## 🏪 Proveedores

### GET `/proveedores`
Listar proveedores

### POST `/proveedores`
Crear proveedor
```json
{
    "nombre": "Proveedor ABC",
    "contacto": "contacto@proveedor.com"
}
```

### GET `/proveedores/{id}`
Obtener proveedor específico

### PUT `/proveedores/{id}`
Actualizar proveedor

### DELETE `/proveedores/{id}`
Eliminar proveedor

---

## 🏷️ Categorías

### GET `/categorias`
Listar categorías

### POST `/categorias`
Crear categoría
```json
{
    "nombre": "Nueva Categoría"
}
```

### GET `/categorias/{id}`
Obtener categoría específica

### PUT `/categorias/{id}`
Actualizar categoría

### DELETE `/categorias/{id}`
Eliminar categoría

---

## 📊 Dashboard y Reportes

### GET `/dashboard/resumen`
Resumen general del sistema
```json
{
    "total_productos": 50,
    "total_categorias": 8,
    "total_proveedores": 5,
    "productos_sin_stock": 3,
    "productos_por_vencer": 5,
    "ventas_hoy": 12,
    "ingresos_hoy": 850.75
}
```

### GET `/config/app`
Configuración para frontend
```json
{
    "categorias": [...],
    "proveedores": [...],
    "configuracion": {
        "stock_minimo_default": 10,
        "dias_alerta_vencimiento": 15,
        "moneda": "MXN",
        "paginacion_default": 15
    },
    "version_api": "1.0.0"
}
```

---

## 🔒 Headers Requeridos

Para todas las peticiones POST/PUT/DELETE:
```
Content-Type: application/json
Accept: application/json
```

---

## ⚡ Características Especiales

### Control de Stock FEFO
El sistema implementa **First Expired, First Out** - los productos que vencen primero se venden automáticamente primero.

### Paginación
Todos los endpoints de listado soportan paginación:
- `per_page`: elementos por página (default: 15)
- `page`: página actual

### Validaciones
- Campos requeridos validados
- Formatos de fecha verificados
- Stock no puede ser negativo
- Referencias a productos/categorías existentes

### Transacciones
Las ventas utilizan transacciones de base de datos para garantizar consistencia.

---

## 🧪 Datos de Prueba

El seeder incluye:
- 6 categorías (Bebidas, Lácteos, Carnes, etc.)
- 5 proveedores
- 10 productos variados
- 12 lotes con diferentes fechas de vencimiento
- Algunos productos próximos a vencer
- Algunos productos con stock bajo

---

## 🚀 Ejemplos de Uso en Frontend

### Obtener productos con filtros
```javascript
// React/JavaScript ejemplo
const fetchProductos = async (categoria = null, busqueda = '') => {
    const params = new URLSearchParams();
    if (categoria) params.append('categoria_id', categoria);
    if (busqueda) params.append('q', busqueda);
    
    const response = await fetch(`/api/productos/search?${params}`);
    return response.json();
};
```

### Crear venta
```javascript
const crearVenta = async (items) => {
    const response = await fetch('/api/ventas', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ items })
    });
    return response.json();
};
```

---

## 📞 Soporte

Para reportar problemas o sugerir mejoras, crear un issue en el repositorio.

**Versión API:** 1.0.0  
**Laravel:** 11.x  
**PHP:** 8.2+