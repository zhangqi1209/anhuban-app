import React from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Toast: React.FC = () => {
  const { toast, hideToast } = useApp();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-success" />,
    error: <XCircle className="w-5 h-5 text-danger" />,
    info: <Info className="w-5 h-5 text-primary-500" />,
  };

  const bgColors = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200',
  };

  return (
    <div className="fixed top-20 left-4 right-4 z-50 flex justify-center pointer-events-none">
      <div 
        className={`
          pointer-events-auto flex items-center space-x-3 px-4 py-3 rounded-xl shadow-lg border
          animate-fade-in ${bgColors[toast.type]}
        `}
      >
        {icons[toast.type]}
        <span className="text-gray-800 font-medium">{toast.message}</span>
        <button 
          onClick={hideToast}
          className="p-1 hover:bg-black/5 rounded-full transition-all"
        >
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
