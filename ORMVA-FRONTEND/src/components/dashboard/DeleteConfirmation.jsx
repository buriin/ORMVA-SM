import React from 'react';
import { 
  Trash2, 
  AlertTriangle, 
  ShieldAlert, 
  XCircle, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const DeleteConfirmation = ({ 
  item, 
  onConfirm, 
  onClose, 
  customMessage,
  confirmText = "Confirmer la suppression",
  cancelText = "Annuler l'opération",
  variant = "delete", // "delete", "warning", "danger", "info"
  title,
  description
}) => {
  
  const getVariantConfig = (variant) => {
    const configs = {
      delete: {
        icon: Trash2,
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
        buttonBg: 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800',
        borderColor: 'border-red-200',
        bgColor: 'bg-red-50'
      },
      warning: {
        icon: AlertTriangle,
        iconBg: 'bg-yellow-100',
        iconColor: 'text-yellow-600',
        buttonBg: 'bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800',
        borderColor: 'border-yellow-200',
        bgColor: 'bg-yellow-50'
      },
      danger: {
        icon: ShieldAlert,
        iconBg: 'bg-red-100',
        iconColor: 'text-red-600',
        buttonBg: 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800',
        borderColor: 'border-red-200',
        bgColor: 'bg-red-50'
      },
      info: {
        icon: AlertCircle,
        iconBg: 'bg-blue-100',
        iconColor: 'text-blue-600',
        buttonBg: 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800',
        borderColor: 'border-blue-200',
        bgColor: 'bg-blue-50'
      }
    };
    return configs[variant] || configs.delete;
  };

  const config = getVariantConfig(variant);
  const Icon = config.icon;
  
  const getDefaultContent = () => {
    const titles = {
      delete: "Confirmer la suppression",
      warning: "Attention requise", 
      danger: "Action critique",
      info: "Confirmation nécessaire"
    };

    const descriptions = {
      delete: "Cette action supprimera définitivement cet élément. Cette opération est irréversible et toutes les données associées seront perdues.",
      warning: "Cette action nécessite votre attention. Veuillez vérifier les informations avant de continuer.",
      danger: "Cette action est critique et peut avoir des conséquences importantes sur le système.",
      info: "Veuillez confirmer que vous souhaitez effectuer cette action."
    };

    return (
      <div className="text-center">
        <h3 className="text-xl font-bold text-gray-900 mb-3">
          {title || titles[variant]}
        </h3>
        <p className="text-gray-600 leading-relaxed">
          {description || descriptions[variant]}
        </p>
        {item && (
          <div className={`mt-4 p-3 rounded-lg ${config.bgColor} ${config.borderColor} border`}>
            <p className="text-sm font-medium text-gray-700">
              Élément concerné: <span className="font-bold">{item.nom || item.name || item.title || `ID: ${item.id}`}</span>
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-8">
      {/* Icône principale avec animation */}
      <div className="text-center mb-6">
        <div className={`mx-auto flex items-center justify-center h-16 w-16 rounded-full ${config.iconBg} shadow-lg mb-4 animate-pulse`}>
          <Icon className={`h-8 w-8 ${config.iconColor}`} strokeWidth={2.5} />
        </div>
      </div>
      
      {/* Contenu principal */}
      <div className="mb-8">
        {customMessage || getDefaultContent()}
      </div>
      
      {/* Actions avec icônes */}
      <div className="flex justify-center gap-4 pt-4 border-t border-gray-200">
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-semibold shadow-sm hover:shadow-md transform hover:scale-105"
        >
          <XCircle className="h-4 w-4" />
          {cancelText}
        </button>
        
        <button
          onClick={() => {
            onConfirm(item?.id);
            onClose();
          }}
          className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 ${config.buttonBg}`}
        >
          <CheckCircle className="h-4 w-4" />
          {confirmText}
        </button>
      </div>

      {/* Avertissement de sécurité */}
      {variant === 'delete' && (
        <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <ShieldAlert className="h-4 w-4 text-gray-500" />
            <span className="font-medium">
              Sécurité: Cette action nécessite une confirmation administrative
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeleteConfirmation;