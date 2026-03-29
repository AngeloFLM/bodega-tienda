import { useState } from 'react';
import { Menu, X, Package, Bell, User } from 'lucide-react';
import NotificationCenter from './NotificationCenter.jsx';

const Navbar = ({ onToggleSidebar }) => {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Lado izquierdo - Logo y menú */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            <Menu className="w-6 h-6 text-gray-600" />
          </button>

          <div className="flex items-center space-x-2">
            <Package className="w-8 h-8 text-emerald-600" />
            <span className="text-xl font-bold text-gray-800">
              Sistema Bodega
            </span>
          </div>
        </div>

        {/* Lado derecho - Notificaciones y usuario */}
        <div className="flex items-center space-x-4">
          {/* Sistema de notificaciones inteligente */}
          <NotificationCenter />

          {/* Usuario */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <span className="text-sm text-gray-700 font-medium">Administrador</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;