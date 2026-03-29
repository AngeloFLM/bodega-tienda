import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  FolderOpen, 
  Truck, 
  Archive, 
  ShoppingCart,
  ChevronRight,
  X
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const currentPath = location.pathname;

  // Elementos del menú
  const menuItems = [
    {
      path: '/',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Resumen general'
    },
    {
      path: '/productos',
      label: 'Productos',
      icon: Package,
      description: 'Gestión de productos'
    },
    {
      path: '/categorias',
      label: 'Categorías',
      icon: FolderOpen,
      description: 'Organizar productos'
    },
    {
      path: '/proveedores',
      label: 'Proveedores',
      icon: Truck,
      description: 'Gestión de proveedores'
    },
    {
      path: '/lotes',
      label: 'Lotes',
      icon: Archive,
      description: 'Control de inventario'
    },
    {
      path: '/ventas',
      label: 'Ventas',
      icon: ShoppingCart,
      description: 'Proceso de ventas'
    }
  ];

  return (
    <>
      {/* Overlay para móvil */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white shadow-lg border-r border-gray-200 z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Header del sidebar */}
        <div className="p-4 border-b border-gray-200 lg:hidden">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Menú</h2>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-gray-100"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Navegación */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => {
                  // Cerrar sidebar en móvil al hacer click
                  if (window.innerWidth < 1024) {
                    onClose();
                  }
                }}
                className={`
                  flex items-center px-4 py-3 rounded-lg transition-all duration-200
                  group hover:bg-emerald-50 hover:border-emerald-200
                  ${isActive 
                    ? 'bg-emerald-100 border-emerald-300 text-emerald-800' 
                    : 'text-gray-700 hover:text-emerald-700'
                  }
                `}
              >
                <Icon className={`
                  w-5 h-5 mr-3 
                  ${isActive ? 'text-emerald-600' : 'text-gray-500 group-hover:text-emerald-600'}
                `} />
                <div className="flex-1">
                  <p className={`
                    text-sm font-medium
                    ${isActive ? 'text-emerald-800' : 'text-gray-700 group-hover:text-emerald-700'}
                  `}>
                    {item.label}
                  </p>
                  <p className="text-xs text-gray-500">
                    {item.description}
                  </p>
                </div>
                <ChevronRight className={`
                  w-4 h-4 transition-transform duration-200
                  ${isActive ? 'text-emerald-600' : 'text-gray-400 group-hover:text-emerald-600'}
                  ${isActive ? 'rotate-90' : 'group-hover:translate-x-1'}
                `} />
              </Link>
            );
          })}
        </nav>

        {/* Información adicional en la parte inferior */}
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-600 text-center">
              Sistema de Bodega v1.0
            </p>
            <p className="text-xs text-gray-500 text-center mt-1">
              Gestión inteligente de inventario
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;