/**
 * Formateadores para fechas, precios y otros datos
 */

/**
 * Formatea un precio en soles peruanos (PEN)
 */
export const formatearPrecio = (precio) => {
  // Validar que el precio sea un número válido
  const precioNumerico = parseFloat(precio);
  if (isNaN(precioNumerico)) {
    return 'S/ 0.00';
  }
  
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(precioNumerico);
};

/**
 * Formatea una fecha en formato legible
 */
export const formatearFecha = (fecha) => {
  return new Date(fecha).toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Formatea una fecha corta (solo números)
 */
export const formatearFechaCorta = (fecha) => {
  return new Date(fecha).toLocaleDateString('es-CO');
};

/**
 * Formatea fecha y hora
 */
export const formatearFechaHora = (fecha) => {
  return new Date(fecha).toLocaleString('es-CO');
};

/**
 * Calcula días restantes hasta una fecha
 */
export const calcularDiasRestantes = (fecha) => {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0); // Resetear horas para cálculo preciso
  
  const fechaVencimiento = new Date(fecha);
  fechaVencimiento.setHours(0, 0, 0, 0); // Resetear horas para cálculo preciso
  
  const diferencia = fechaVencimiento - hoy;
  const dias = Math.ceil(diferencia / (1000 * 60 * 60 * 24));
  
  // Asegurar que siempre devolvemos un número entero
  return parseInt(dias);
};

/**
 * Determina si un producto está próximo a vencer (menos de 7 días)
 */
export const estaProximoVencer = (fecha) => {
  const dias = calcularDiasRestantes(fecha);
  return dias <= 7 && dias > 0;
};

/**
 * Determina si un producto está vencido
 */
export const estaVencido = (fecha) => {
  const dias = calcularDiasRestantes(fecha);
  return dias < 0;
};

/**
 * Formatea números grandes con K, M, etc.
 */
export const formatearNumero = (numero) => {
  if (numero >= 1000000) {
    return (numero / 1000000).toFixed(1) + 'M';
  }
  if (numero >= 1000) {
    return (numero / 1000).toFixed(1) + 'K';
  }
  return numero.toString();
};

/**
 * Capitaliza la primera letra de una cadena
 */
export const capitalizar = (texto) => {
  return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
};

/**
 * Calcula el stock total de un producto sumando todos sus lotes
 */
export const calcularStockTotal = (producto) => {
  if (!producto.lotes || producto.lotes.length === 0) {
    return 0;
  }
  return producto.lotes.reduce((total, lote) => total + (parseInt(lote.stock) || 0), 0);
};

/**
 * Obtiene el lote más próximo a vencer de un producto
 */
export const obtenerLoteMasProximoVencer = (producto) => {
  if (!producto.lotes || producto.lotes.length === 0) {
    return null;
  }
  
  return producto.lotes.reduce((closest, lote) => {
    if (!closest) return lote;
    return new Date(lote.fecha_vencimiento) < new Date(closest.fecha_vencimiento) ? lote : closest;
  }, null);
};