# Necesidades y Avances del Proyecto

Documento vivo para registrar objetivos del negocio, requerimientos, decisiones y progreso de implementación.

## 1. Necesidades de negocio (base actual)

- Controlar entradas y salidas de inventario de forma clara.
- Dar seguimiento a fechas de vencimiento para evitar pérdidas.
- Consultar precios rápidamente para atención diaria.
- Actualizar precios de productos volátiles de manera ágil.
- Mantener una operación simple para uso familiar interno.

## 2. Requerimientos funcionales actuales

- Registro y edición de productos.
- Gestión de lotes con stock y fecha de vencimiento.
- Registro de ventas con descuento de inventario.
- Alertas de productos por vencer y stock bajo.
- Dashboard con resumen operativo.

## 3. Requerimientos no funcionales (objetivo de mejora)

- Seguridad básica para acceso interno (autenticación y permisos).
- Integridad de datos y validaciones robustas.
- Trazabilidad de cambios por ramas y Pull Requests.
- Estabilidad en despliegues y respaldo en repositorio remoto.
- Mantener API desacoplada del frontend para permitir futuros clientes, incluyendo una app Android.

## 4. Registro de avances

## Fecha: 2026-03-29

### Avances completados

- Se creó repositorio remoto del proyecto completo.
- Se configuró estrategia de ramas:
  - main para producción.
  - develop para desarrollo.
- Se subió respaldo inicial del proyecto al remoto.
- Se documentó el contexto real del negocio: tienda familiar enfocada en inventario, vencimientos y actualización ágil de precios.
- Se mejoró la pantalla de ventas del frontend con enfoque operativo y responsive.
- Se habilitó búsqueda rápida de productos orientada a cobro y consulta de precios.
- Se dejó soporte inicial para búsqueda por voz en navegadores compatibles.
- Se implementó edición rápida de precio con historial visible desde la vista de productos.
- Se habilitó acceso de prueba por red local para abrir la app desde el celular usando la IP de la PC.
- Se agregó dictado inicial por voz en el nombre del producto dentro del formulario de alta/edición.
- Se rehizo el módulo de productos para que sea más usable en celular con tarjetas móviles, modal adaptable y formulario más cómodo.

### Pendientes inmediatos

- Ejecutar proyecto completo en entorno local como base de trabajo.
- Iniciar mejoras desde develop.
- Definir y aplicar primera ronda de endurecimiento técnico (seguridad/validación).

## Fecha: 2026-03-29

### Cambio o avance
- Se analizó el escenario de producción/despliegue para una tienda familiar con pocos usuarios.

### Requerimiento nuevo o ajustado
- La solución de producción debe tener costo cero o muy bajo.
- Debe permitir uso por 2 o 3 personas sin infraestructura empresarial compleja.
- Debe priorizar simplicidad operativa y consistencia de datos sobre soluciones creativas pero frágiles.
- El uso concurrente real esperado es bajo; normalmente una sola persona usará el sistema al mismo tiempo.
- Se prefiere MariaDB/MySQL por conocimiento previo y facilidad de mantenimiento.
- SQLite queda reservado solo para una prueba experimental futura en una rama separada, no como camino principal.

### Impacto esperado
- Poder usar el sistema fuera de la PC principal sin complicar demasiado la administración.
- Tener una ruta clara de crecimiento desde un despliegue casero a uno más serio si el uso aumenta.

### Estado
- [x] Alternativas evaluadas
- [x] Recomendación inicial definida
- [ ] Estrategia final de despliegue implementada

### Notas técnicas
- Opción recomendada inicial:
  - mantener una sola base de datos central,
  - desplegar API + BD en una sola máquina confiable de casa/tienda,
  - permitir acceso privado desde otras personas de la familia por red local o VPN privada.
- Restricción adicional confirmada:
  - se prioriza costo cero,
  - se tolera baja concurrencia,
  - se busca evitar tecnologías poco conocidas para la operación diaria.
- Alternativa de mejor relación costo/beneficio si luego se quiere acceso remoto estable:
  - Oracle Cloud Always Free o un VPS económico, manteniendo Laravel + MariaDB en un solo servidor pequeño.
- Idea evaluada y no recomendada como primera etapa:
  - SQLite local en varios equipos con sincronización por botón/webhook.
  - Motivo: aumenta mucho la complejidad, puede generar conflictos de inventario, ventas duplicadas o datos desfasados.
- Conclusión técnica actual:
  - es mejor una sola fuente de verdad central que múltiples SQLite sincronizándose.

## Fecha: 2026-03-29

### Cambio o avance
- Se reemplazó la vista básica de ventas por un flujo más útil para mostrador.
- Se configuró el frontend para usar URL de API por variable de entorno.

### Requerimiento nuevo o ajustado
- La consulta rápida de precios debe ser una función central del frontend.
- La búsqueda por voz se considera una mejora futura valiosa para la operación diaria.
- El frontend debe priorizar rapidez de uso antes que complejidad visual innecesaria.

### Impacto esperado
- Menor tiempo de atención al consultar precios o registrar una venta.
- Mejor uso del sistema desde pantallas pequeñas.
- Base lista para evolucionar hacia una app móvil sin rehacer la lógica de negocio.

### Estado
- [x] Flujo inicial de ventas mejorado
- [x] Responsive base reforzado en pantalla de ventas
- [x] Historial de precios visible en frontend
- [ ] Movimientos de inventario visibles en frontend

### Notas técnicas
- La nueva pantalla de ventas incluye:
  - búsqueda rápida,
  - carrito,
  - método de pago,
  - observaciones,
  - registro real de venta,
  - soporte inicial de voz mediante Web Speech API si el navegador lo permite.
- Se agregó .env.example en frontend para configurar VITE_API_BASE_URL.
- En desarrollo local por WiFi, el frontend usa proxy de Vite hacia Laravel para evitar configurar manualmente la API en el celular.

## Fecha: 2026-03-29

### Cambio o avance
- Se definió la primera evolución del modelo de datos sin romper el flujo actual.
- Se decidió conservar backend y frontend separados para facilitar futuros clientes, incluyendo Android.

### Requerimiento nuevo o ajustado
- Incorporar historial de precios por producto.
- Incorporar movimientos de inventario para entradas, ventas, ajustes, mermas y devoluciones.
- Enriquecer productos y lotes con más contexto operativo.

### Impacto esperado
- Mejor trazabilidad de cambios de precio.
- Mejor control de inventario y causas de variación de stock.
- Base técnica más sólida para reportes y futuras mejoras.

### Estado
- [x] Definido
- [x] Base técnica inicial implementada
- [ ] Implementado por completo en todos los flujos

### Notas técnicas
- Nuevas prioridades de esquema:
  - productos: codigo_interno, codigo_barras, unidad_medida, stock_minimo, activo.
  - lotes: codigo_lote, fecha_ingreso, stock_inicial, costo_unitario, estado.
  - historial_precios: trazabilidad de cambios de precio.
  - movimientos_inventario: trazabilidad de entradas, ventas, ajustes y mermas.
- La implementación debe ser progresiva y compatible con la base actual.
- Ya se agregaron migraciones en Laravel para crear/normalizar tablas de negocio y extender el esquema actual.
- Ya se agregó soporte inicial en backend para:
  - registrar historial de precios,
  - registrar movimientos de inventario,
  - aceptar nuevos campos operativos en productos y lotes.
- Estado local verificado tras migraciones:
  - categorias: 7
  - productos: 11
  - lotes: 13
  - ventas: 0

## 5. Backlog priorizado

1. Seguridad y acceso
- Definir autenticación para usuarios internos.
- Proteger endpoints críticos de inventario y ventas.

2. Inventario y vencimientos
- Afinar alertas por cercanía de vencimiento.
- Revisar reglas de lotes para evitar inconsistencias de stock.
- Registrar movimientos de inventario para entender cada cambio de stock.

3. Precios y operación diaria
- Optimizar flujo de actualización de precios.
- Facilitar consultas rápidas por producto.
- Guardar historial de cambios de precio.
- Crear edición rápida de precio desde la vista de productos.
- Mostrar historial de precios en frontend.

4. Calidad técnica
- Agregar pruebas de dominio (inventario, ventas, lotes).
- Versionar y revisar migraciones de negocio faltantes.
- Normalizar catálogos y depurar inconsistencias de datos base.

5. Arquitectura evolutiva
- Mantener la API como capa reutilizable para otros clientes.
- Preparar el contrato de la API para una futura app móvil.

6. Frontend operativo
- Consolidar ventas como pantalla principal de operación diaria.
- Mejorar la experiencia móvil y de mostrador.
- Mantener búsqueda rápida como eje principal de uso.

7. Despliegue y operación
- Definir una estrategia de producción de bajo costo para pocos usuarios.
- Priorizar despliegue centralizado antes que sincronización distribuida manual.
- Evaluar acceso privado por red local, Tailscale o VPN similar.
- Mantener respaldos automáticos de base de datos como requisito mínimo.

## 6. Opciones de despliegue consideradas

### Opción A. Servidor local en casa o tienda

- API Laravel + MariaDB corriendo en una PC fija o mini PC.
- Frontend compilado y servido desde la misma máquina.
- Acceso desde la misma red WiFi o LAN.

Ventajas:
- Costo casi cero.
- Fácil de empezar.
- Control total del sistema.

Riesgos:
- Depende de que esa máquina esté encendida.
- Si se daña la PC y no hay backups, se pierde información.

### Opción B. Servidor local + acceso privado remoto

- Misma base que la opción A.
- Acceso remoto con Tailscale, ZeroTier o VPN privada similar.

Ventajas:
- Sigue siendo barato.
- No expone la app públicamente.
- Útil para pocos usuarios familiares.

Riesgos:
- Requiere configuración inicial de red.
- Depende de internet del lugar donde esté la máquina principal.

### Opción C. Nube gratuita o casi gratuita

- Backend y base en Oracle Cloud Always Free o proveedor similar.
- Frontend estático en Vercel/Netlify si conviene separarlo.

Ventajas:
- Más disponibilidad.
- No depende de tener una PC prendida en casa.

Riesgos:
- Más trabajo técnico inicial.
- Las opciones totalmente gratis pueden cambiar condiciones o volverse limitadas.

### Opción D. SQLite distribuido con sincronización

- Cada equipo guarda datos localmente y luego intenta sincronizar cambios.

Ventajas:
- Funciona offline en teoría.

Riesgos:
- Alta complejidad.
- Riesgo de conflictos de stock, precios y ventas.
- Mala opción para un sistema de inventario si no existe motor de sincronización serio.

### Recomendación actual

- Primera etapa recomendada: opción A o B.
- Evolución recomendada si el sistema crece: opción C.
- No adoptar opción D como primera estrategia.

## 7. Plantilla para nuevas entradas

Copiar este bloque cada vez que se haga una mejora o se detecte un nuevo requerimiento:

```md
## Fecha: AAAA-MM-DD

### Cambio o avance
- 

### Requerimiento nuevo o ajustado
- 

### Impacto esperado
- 

### Estado
- [ ] Pendiente
- [ ] En progreso
- [x] Completado

### Notas técnicas
- 
```

## 8. Decisiones clave

- Se trabajará sobre develop para cambios normales.
- main se reservará para versiones estables.
- Cada mejora relevante debe registrarse en este documento.
- La estrategia preferida de despliegue es centralizada, no distribuida por sincronización manual.
