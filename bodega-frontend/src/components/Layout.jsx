import { useState } from 'react';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar fijo en la parte superior */}
      <div className="fixed top-0 left-0 right-0 z-30">
        <Navbar onToggleSidebar={toggleSidebar} />
      </div>

      <div className="flex pt-16"> {/* pt-16 para compensar la altura del navbar fijo */}
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

        {/* Contenido principal */}
        <main className="flex-1 lg:ml-4 min-h-screen">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;