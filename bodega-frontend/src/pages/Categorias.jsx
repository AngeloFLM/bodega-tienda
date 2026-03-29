import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Tag, Package, Search } from 'lucide-react';
import Button from '../components/Button.jsx';
import Table from '../components/Table.jsx';
import CategoriaForm from '../components/CategoriaForm.jsx';
import { categoriasService } from '../services/categorias.js';

/**
 * Página de Categorías - Gestión de categorías
 */
const Categorias = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Cargar categorías al inicializar
  useEffect(() => {
    cargarCategorias();
  }, []);

  const cargarCategorias = async () => {
    try {
      setLoading(true);
      const data = await categoriasService.getCategorias();
      setCategorias(data);
    } catch (error) {
      console.error('Error cargando categorías:', error);
      alert('Error al cargar las categorías');
    } finally {
      setLoading(false);
    }
  };

  // Filtrar categorías por búsqueda
  const categoriasFiltradas = categorias.filter(categoria =>
    categoria.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Manejar creación/actualización de categoría
  const handleSaveCategoria = async (categoria) => {
    await cargarCategorias(); // Recargar la lista
  };

  // Manejar eliminación de categoría
  const handleEliminarCategoria = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar esta categoría?')) {
      try {
        await categoriasService.eliminarCategoria(id);
        await cargarCategorias(); // Recargar la lista
      } catch (error) {
        console.error('Error eliminando categoría:', error);
        alert('Error al eliminar la categoría. Puede tener productos asociados.');
      }
    }
  };

  // Abrir formulario para nueva categoría
  const handleNuevaCategoria = () => {
    setSelectedCategoria(null);
    setIsFormOpen(true);
  };

  // Abrir formulario para editar categoría
  const handleEditarCategoria = (categoria) => {
    setSelectedCategoria(categoria);
    setIsFormOpen(true);
  };

  // Cerrar formulario
  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedCategoria(null);
  };

  // Configuración de columnas para la tabla
  const columns = [
    {
      key: 'nombre',
      label: 'Nombre',
      render: (categoria) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
            <Tag className="w-4 h-4 text-purple-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900">{categoria.nombre}</p>
          </div>
        </div>
      )
    },
    {
      key: 'productos_count',
      label: 'Productos',
      render: (categoria) => (
        <div className="flex items-center space-x-2">
          <Package className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600">
            {categoria.productos ? categoria.productos.length : 0} productos
          </span>
        </div>
      )
    },
    {
      key: 'acciones',
      label: 'Acciones',
      render: (categoria) => (
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEditarCategoria(categoria)}
            className="text-blue-600 hover:bg-blue-50"
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEliminarCategoria(categoria.id)}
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
          <h1 className="text-2xl font-bold text-gray-800">Categorías</h1>
          <p className="text-gray-600">Organiza tus productos por categorías</p>
        </div>
        <Button
          variant="primary"
          onClick={handleNuevaCategoria}
          className="flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva Categoría</span>
        </Button>
      </div>

      {/* Barra de búsqueda */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar categorías por nombre..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Categorías</p>
              <p className="text-2xl font-bold text-gray-800">{categorias.length}</p>
            </div>
            <Tag className="w-8 h-8 text-purple-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Productos Categorizados</p>
              <p className="text-2xl font-bold text-gray-800">
                {categorias.reduce((total, c) => total + (c.productos ? c.productos.length : 0), 0)}
              </p>
            </div>
            <Package className="w-8 h-8 text-emerald-600" />
          </div>
        </div>
      </div>

      {/* Vista de Grid - Categorías como tarjetas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {categoriasFiltradas.map((categoria) => (
          <div
            key={categoria.id}
            className="bg-white rounded-lg shadow hover:shadow-md transition-shadow duration-200 p-4 border border-gray-200"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <Tag className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex items-center space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEditarCategoria(categoria)}
                  className="text-blue-600 hover:bg-blue-50 p-1"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEliminarCategoria(categoria.id)}
                  className="text-red-600 hover:bg-red-50 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <h3 className="font-medium text-gray-900 mb-2">{categoria.nombre}</h3>
            <div className="flex items-center text-sm text-gray-600">
              <Package className="w-4 h-4 mr-1" />
              <span>
                {categoria.productos ? categoria.productos.length : 0} productos
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Mensaje cuando no hay categorías */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : categoriasFiltradas.length === 0 ? (
        <div className="text-center py-8 bg-white rounded-lg shadow">
          <Tag className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">No se encontraron categorías</p>
          <p className="text-sm text-gray-400">
            {searchTerm ? 'Intenta con otro término de búsqueda' : 'Crea tu primera categoría'}
          </p>
        </div>
      ) : null}

      {/* Formulario de categoría */}
      <CategoriaForm
        categoria={selectedCategoria}
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveCategoria}
      />
    </div>
  );
};

export default Categorias;