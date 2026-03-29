import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Save, X, User, Phone } from 'lucide-react';
import Button from '../components/Button.jsx';
import { proveedoresService } from '../services/proveedores.js';

/**
 * Formulario para crear/editar proveedores
 */
const ProveedorForm = ({ proveedor, isOpen, onClose, onSave }) => {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: {
      nombre: '',
      contacto: ''
    }
  });

  // Cargar datos del proveedor cuando se abre para editar
  useEffect(() => {
    if (proveedor) {
      reset({
        nombre: proveedor.nombre || '',
        contacto: proveedor.contacto || ''
      });
    } else {
      reset({
        nombre: '',
        contacto: ''
      });
    }
  }, [proveedor, reset]);

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      let resultado;
      if (proveedor) {
        // Actualizar proveedor existente
        resultado = await proveedoresService.actualizarProveedor(proveedor.id, data);
      } else {
        // Crear nuevo proveedor
        resultado = await proveedoresService.crearProveedor(data);
      }

      onSave(resultado);
      onClose();
      
    } catch (err) {
      console.error('Error guardando proveedor:', err);
      alert('Error al guardar el proveedor. Verifique los datos e intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            {proveedor ? 'Editar Proveedor' : 'Nuevo Proveedor'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {/* Nombre del proveedor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-2" />
              Nombre del Proveedor *
            </label>
            <input
              type="text"
              {...register('nombre', { 
                required: 'El nombre es requerido',
                minLength: { value: 2, message: 'Mínimo 2 caracteres' },
                maxLength: { value: 100, message: 'Máximo 100 caracteres' }
              })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              placeholder="Ej: Distribuidora San José"
            />
            {errors.nombre && (
              <p className="text-red-500 text-sm mt-1">{errors.nombre.message}</p>
            )}
          </div>

          {/* Contacto */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="w-4 h-4 inline mr-2" />
              Información de Contacto
            </label>
            <input
              type="text"
              {...register('contacto', {
                maxLength: { value: 100, message: 'Máximo 100 caracteres' }
              })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              placeholder="Teléfono, email o dirección"
            />
            {errors.contacto && (
              <p className="text-red-500 text-sm mt-1">{errors.contacto.message}</p>
            )}
          </div>

          {/* Botones de acción */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="flex items-center space-x-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{loading ? 'Guardando...' : 'Guardar'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProveedorForm;