/**
 * Página de Ventas - Proceso de ventas
 */
const Ventas = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Ventas</h1>
        <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg">
          Nueva Venta
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-600">
          Proceso de ventas con carrito de compras y gestión de transacciones.
        </p>
      </div>
    </div>
  );
};

export default Ventas;