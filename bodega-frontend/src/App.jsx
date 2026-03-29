import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';

// Importar páginas
import Dashboard from './pages/Dashboard.jsx';
import Productos from './pages/Productos.jsx';
import Categorias from './pages/Categorias.jsx';
import Proveedores from './pages/Proveedores.jsx';
import Lotes from './pages/Lotes.jsx';
import Ventas from './pages/Ventas.jsx';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/proveedores" element={<Proveedores />} />
          <Route path="/lotes" element={<Lotes />} />
          <Route path="/ventas" element={<Ventas />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
