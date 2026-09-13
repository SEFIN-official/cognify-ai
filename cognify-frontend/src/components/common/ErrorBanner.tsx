import { FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiAlertTriangle, FiX, FiRefreshCw, FiWifi, FiLock, FiServer } from 'react-icons/fi';

interface ErrorBannerProps {
  error: string | null;
  onDismiss?: () => void;
  onRetry?: () => void;
  type?: 'error' | 'warning' | 'info';
  className?: string;
}

/**
 * Professional error banner component for displaying API errors inline
 */
const ErrorBanner: FC<ErrorBannerProps> = ({ 
  error, 
  onDismiss, 
  onRetry, 
  type = 'error',
  className = '' 
}) => {
  if (!error) return null;

  // Determine icon based on error message
  const getIcon = () => {
    const lowerError = error.toLowerCase();
    if (lowerError.includes('network') || lowerError.includes('connection') || lowerError.includes('timeout')) {
      return <FiWifi className="w-5 h-5" />;
    }
    if (lowerError.includes('403') || lowerError.includes('unauthorized') || lowerError.includes('access denied') || lowerError.includes('api key')) {
      return <FiLock className="w-5 h-5" />;
    }
    if (lowerError.includes('500') || lowerError.includes('server')) {
      return <FiServer className="w-5 h-5" />;
    }
    return <FiAlertTriangle className="w-5 h-5" />;
  };

  // Color schemes (light theme)
  const colorSchemes = {
    error: {
      bg: 'from-red-50 to-red-50/80',
      border: 'border-red-200',
      icon: 'bg-red-100 text-red-600',
      text: 'text-red-800',
      button: 'bg-red-100 hover:bg-red-200 text-red-700',
    },
    warning: {
      bg: 'from-amber-50 to-amber-50/80',
      border: 'border-amber-200',
      icon: 'bg-amber-100 text-amber-700',
      text: 'text-amber-800',
      button: 'bg-amber-100 hover:bg-amber-200 text-amber-700',
    },
    info: {
      bg: 'from-blue-50 to-blue-50/80',
      border: 'border-blue-200',
      icon: 'bg-blue-100 text-blue-600',
      text: 'text-blue-800',
      button: 'bg-blue-100 hover:bg-blue-200 text-blue-700',
    },
  };

  const colors = colorSchemes[type];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className={`relative overflow-hidden rounded-xl border ${colors.border} ${className}`}
      >
        {/* Gradient background */}
        <div className={`absolute inset-0 bg-gradient-to-r ${colors.bg}`} />
        
        {/* Content */}
        <div className="relative flex items-center gap-4 p-4">
          {/* Icon */}
          <div className={`flex-shrink-0 p-2.5 rounded-lg ${colors.icon}`}>
            {getIcon()}
          </div>

          {/* Message */}
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-medium ${colors.text}`}>
              {error}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {onRetry && (
              <button
                onClick={onRetry}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${colors.button}`}
              >
                <FiRefreshCw className="w-4 h-4" />
                Retry
              </button>
            )}
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200 transition-all"
              >
                <FiX className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ErrorBanner;
