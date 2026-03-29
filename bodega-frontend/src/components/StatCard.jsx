import { AlertTriangle, Package, TrendingDown, TrendingUp, Clock } from 'lucide-react';

/**
 * Componente para mostrar tarjetas de estadísticas mejorado
 */
const StatCard = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  color = 'primary',
  loading = false,
  trend = 'neutral' // up, down, neutral
}) => {
  const colorVariants = {
    primary: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
      icon: 'text-emerald-600'
    },
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      icon: 'text-blue-600'
    },
    green: {
      bg: 'bg-green-50',
      text: 'text-green-600',
      icon: 'text-green-600'
    },
    orange: {
      bg: 'bg-orange-50',
      text: 'text-orange-600',
      icon: 'text-orange-600'
    },
    red: {
      bg: 'bg-red-50',
      text: 'text-red-600',
      icon: 'text-red-600'
    },
    secondary: {
      bg: 'bg-cyan-50',
      text: 'text-cyan-600',
      icon: 'text-cyan-600'
    },
    warning: {
      bg: 'bg-amber-50',
      text: 'text-amber-600',
      icon: 'text-amber-600'
    },
    danger: {
      bg: 'bg-red-50',
      text: 'text-red-600',
      icon: 'text-red-600'
    }
  };

  const variant = colorVariants[color];

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="flex items-center justify-between mb-4">
            <div className="h-4 bg-gray-200 rounded w-20"></div>
            <div className="h-8 w-8 bg-gray-200 rounded"></div>
          </div>
          <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-24"></div>
        </div>
      </div>
    );
  }

  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-3 h-3 text-green-500" />;
      case 'down':
        return <TrendingDown className="w-3 h-3 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 hover:border-gray-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <h3 className="text-sm font-medium text-gray-600">{title}</h3>
          {getTrendIcon()}
        </div>
        <div className={`p-3 rounded-xl ${variant.bg} shadow-sm`}>
          <Icon className={`w-6 h-6 ${variant.icon}`} />
        </div>
      </div>
      <div className="space-y-2">
        <p className={`text-3xl font-bold ${variant.text}`}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </p>
        {subtitle && (
          <p className="text-sm text-gray-500 font-medium">{subtitle}</p>
        )}
      </div>
    </div>
  );
};

export default StatCard;