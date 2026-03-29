/**
 * Página de Lotes - Control de inventario por lotes
 */
const Lotes = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Lotes</h1>
        <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg">
          Nuevo Lote
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-600">
          Control de inventario por lotes con fechas de vencimiento y sistema FEFO.
        </p>
      </div>
    </div>
  );
};

export default Lotes;