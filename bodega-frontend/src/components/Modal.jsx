import { X } from 'lucide-react';
import Button from './Button.jsx';

/**
 * Componente Modal reutilizable
 */
const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  size = 'md',
  showCloseButton = true 
}) => {
  if (!isOpen) return null;

  // Tamaños del modal
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  // Cerrar modal al hacer click en el backdrop
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
      onClick={handleBackdropClick}
    >
      <div className={`bg-white shadow-xl w-full ${sizes[size]} max-h-[100dvh] overflow-hidden rounded-t-3xl sm:max-h-[90vh] sm:rounded-2xl`}>
        {/* Header del modal */}
        {(title || showCloseButton) && (
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-4 sm:px-6 sm:py-5">
            {title && (
              <h2 className="text-base font-semibold text-gray-800 sm:text-xl">{title}</h2>
            )}
            {showCloseButton && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="rounded-full p-2 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </Button>
            )}
          </div>
        )}

        {/* Contenido del modal */}
        <div className="overflow-y-auto px-4 py-4 max-h-[calc(100dvh-4.5rem)] sm:max-h-[calc(90vh-5rem)] sm:px-6 sm:py-6">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;