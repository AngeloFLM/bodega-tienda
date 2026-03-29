/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Colores personalizados del sistema de bodega
        'bodega': {
          'primary': '#059669',      // Verde Almacén
          'secondary': '#0891b2',    // Azul Gestión
          'warning': '#d97706',      // Naranja Alerta
          'danger': '#dc2626',       // Rojo Crítico
          'success': '#16a34a',      // Verde Éxito
          'neutral': '#6b7280',      // Gris Neutro
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        'custom': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}