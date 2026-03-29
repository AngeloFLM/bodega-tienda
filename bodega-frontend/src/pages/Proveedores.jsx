import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, User, Phone, Package, Search } from 'lucide-react';
import Button from '../components/Button.jsx';
import Table from '../components/Table.jsx';
import ProveedorForm from '../components/ProveedorForm.jsx';
import { proveedoresService } from '../services/proveedores.js';

/**
 * Página de Proveedores - Gestión de proveedores
 */
const Proveedores = () => {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProveedor, setSelectedProveedor] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Cargar proveedores al inicializar
  useEffect(() => {
    cargarProveedores();
  }, []);

  const cargarProveedores = async () => {
    try {
      setLoading(true);
      const data = await proveedoresService.getProveedores();
      setProveedores(data);
    } catch (error) {
      console.error('Error cargando proveedores:', error);
      alert('Error al cargar los proveedores');
    } finally {
      setLoading(false);
    }
  };

  // Filtrar proveedores por búsqueda
  const proveedoresFiltrados = proveedores.filter(proveedor =>
    proveedor.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (proveedor.contacto && proveedor.contacto.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Manejar creación/actualización de proveedor
  const handleSaveProveedor = async (proveedor) => {
    await cargarProveedores(); // Recargar la lista
  };

  // Manejar eliminación de proveedor
  const handleEliminarProveedor = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar este proveedor?')) {
      try {
        await proveedoresService.eliminarProveedor(id);
        await cargarProveedores(); // Recargar la lista
      } catch (error) {
        console.error('Error eliminando proveedor:', error);
        alert('Error al eliminar el proveedor. Puede tener productos asociados.');
      }
    }
  };

  // Abrir formulario para nuevo proveedor
  const handleNuevoProveedor = () => {
    setSelectedProveedor(null);
    setIsFormOpen(true);
  };

  // Abrir formulario para editar proveedor
  const handleEditarProveedor = (proveedor) => {
    setSelectedProveedor(proveedor);
    setIsFormOpen(true);
  };

  // Cerrar formulario
  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedProveedor(null);
  };

  // Configuración de columnas para la tabla
  const columns = [
    {
      key: 'nombre',
      label: 'Nombre',
      render: (proveedor) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900">{proveedor.nombre}</p>
          </div>
        </div>
      )
    },
    {
      key: 'contacto',
      label: 'Contacto',
      render: (proveedor) => (
        <div className="flex items-center space-x-2">
          <Phone className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600">
            {proveedor.contacto || 'Sin contacto'}
          </span>
        </div>
      )
    },
    {
      key: 'productos_count',
      label: 'Productos',
      render: (proveedor) => (
        <div className="flex items-center space-x-2">
          <Package className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600">
            {proveedor.productos ? proveedor.productos.length : 0} productos
          </span>
        </div>
      )
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (proveedor) => (
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEditarProveedor(proveedor)}
            className="text-blue-600 hover:bg-blue-50"
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEliminarProveedor(proveedor.id)}
            className="text-red-600 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Proveedores</h1>
          <p className="text-gray-600">Gestiona la información de tus proveedores</p>
        </div>
        <Button
          variant="primary"
          onClick={handleNuevoProveedor}
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Proveedor</span>
        </Button>
      </div>

      {/* Barra de búsqueda y filtros */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar proveedores por nombre o contacto..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Proveedores</p>
              <p className="text-2xl font-bold text-gray-800">{proveedores.length}</p>
            </div>
            <User className="w-8 h-8 text-emerald-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Con Contacto</p>
              <p className="text-2xl font-bold text-gray-800">
                {proveedores.filter(p => p.contacto).length}
              </p>
            </div>
            <Phone className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Productos Suministrados</p>
              <p className="text-2xl font-bold text-gray-800">
                {proveedores.reduce((total, p) => total + (p.productos ? p.productos.length : 0), 0)}
              </p>
            </div>
            <Package className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Tabla de proveedores */}
      <div className="bg-white rounded-lg shadow">
        <Table
          data={proveedoresFiltrados}
          columns={columns}
          loading={loading}
          emptyMessage="No se encontraron proveedores"
        />
      </div>

      {/* Formulario de proveedor */}
      <ProveedorForm
        proveedor={selectedProveedor}
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveProveedor}
      />
    </div>
  );
};

export default Proveedores;