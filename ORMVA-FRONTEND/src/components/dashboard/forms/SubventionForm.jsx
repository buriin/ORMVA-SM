import React, { useState, useEffect } from 'react';
import { Save, X } from 'lucide-react';

const SubventionForm = ({ item, beneficiaires, user, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    beneficiaire_type: item?.beneficiaire_type || '',
    beneficiaire_id: item?.beneficiaire_id || '',
    type_aide: item?.type_aide || '',
    montant: item?.montant || '',
    date_attribution: item?.date_attribution || new Date().toISOString().split('T')[0],
    source: item?.source || '',
    description: item?.description || ''
  });

  const [filteredBeneficiaires, setFilteredBeneficiaires] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Déterminer les types de bénéficiaires disponibles selon les permissions
  // MODIFICATION: L'agent_cooperative peut maintenant accéder aux éleveurs
  const canAccessEleveurs = ['admin', 'Administrateur', 'agent_elevage', 'agent_cooperative'].includes(user?.role);
  const canAccessCooperatives = ['admin', 'Administrateur', 'agent_cooperative'].includes(user?.role);

  // Déterminer le type par défaut si ce n'est pas un edit
  useEffect(() => {
    if (!item && !formData.beneficiaire_type) {
      if (canAccessEleveurs && !canAccessCooperatives) {
        setFormData(prev => ({ ...prev, beneficiaire_type: 'eleveur' }));
      } else if (!canAccessEleveurs && canAccessCooperatives) {
        setFormData(prev => ({ ...prev, beneficiaire_type: 'cooperative' }));
      } else if (canAccessEleveurs && canAccessCooperatives) {
        // Pour l'agent_cooperative, privilégier les coopératives par défaut
        if (user?.role === 'agent_cooperative') {
          setFormData(prev => ({ ...prev, beneficiaire_type: 'cooperative' }));
        } else {
          setFormData(prev => ({ ...prev, beneficiaire_type: 'eleveur' }));
        }
      }
    }
  }, [item, canAccessEleveurs, canAccessCooperatives, formData.beneficiaire_type, user?.role]);

  useEffect(() => {
    const newFilteredBeneficiaires = formData.beneficiaire_type === 'eleveur' 
      ? beneficiaires.eleveurs || []
      : beneficiaires.cooperatives || [];
    
    setFilteredBeneficiaires(newFilteredBeneficiaires);
    
    // Réinitialiser le bénéficiaire sélectionné si on change de type
    if (!item) {
      setFormData(prev => ({ ...prev, beneficiaire_id: '' }));
    }
  }, [formData.beneficiaire_type, beneficiaires, item]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.beneficiaire_type) {
      newErrors.beneficiaire_type = 'Le type de bénéficiaire est requis';
    }

    // Vérifier si l'utilisateur a les permissions pour ce type
    if (formData.beneficiaire_type === 'eleveur' && !canAccessEleveurs) {
      newErrors.beneficiaire_type = 'Vous n\'avez pas les permissions pour les éleveurs';
    }

    if (formData.beneficiaire_type === 'cooperative' && !canAccessCooperatives) {
      newErrors.beneficiaire_type = 'Vous n\'avez pas les permissions pour les coopératives';
    }

    if (!formData.beneficiaire_id) {
      newErrors.beneficiaire_id = 'Le bénéficiaire est requis';
    }

    if (!formData.type_aide.trim()) {
      newErrors.type_aide = 'Le type d\'aide est requis';
    }

    if (!formData.montant || parseFloat(formData.montant) <= 0) {
      newErrors.montant = 'Le montant doit être supérieur à 0';
    }

    if (!formData.date_attribution) {
      newErrors.date_attribution = 'La date d\'attribution est requise';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      // Préparer les données pour l'envoi
      const submitData = {
        ...formData,
        beneficiaire_id: parseInt(formData.beneficiaire_id),
        montant: parseFloat(formData.montant)
      };
      
      await onSubmit(submitData);
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      // Gérer les erreurs de validation du serveur
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Supprimer l'erreur pour ce champ
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Vérifier si l'utilisateur peut utiliser ce formulaire
  if (!canAccessEleveurs && !canAccessCooperatives) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Accès refusé</h2>
          <p className="text-gray-600 mb-4">
            Vous n'avez pas les permissions pour créer ou modifier des subventions.
          </p>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">
          {item ? 'Modifier Subvention' : 'Nouvelle Subvention'}
        </h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          disabled={loading}
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Type de bénéficiaire */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de bénéficiaire *
            </label>
            <select
              value={formData.beneficiaire_type}
              onChange={(e) => handleInputChange('beneficiaire_type', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.beneficiaire_type ? 'border-red-500' : 'border-gray-300'
              }`}
              required
              disabled={loading}
            >
              <option value="">Sélectionner un type</option>
              {canAccessEleveurs && (
                <option value="eleveur">Éleveur</option>
              )}
              {canAccessCooperatives && (
                <option value="cooperative">Coopérative</option>
              )}
            </select>
            {errors.beneficiaire_type && (
              <p className="mt-1 text-sm text-red-600">{errors.beneficiaire_type}</p>
            )}
          </div>

          {/* Bénéficiaire */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bénéficiaire *
            </label>
            <select
              value={formData.beneficiaire_id}
              onChange={(e) => handleInputChange('beneficiaire_id', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.beneficiaire_id ? 'border-red-500' : 'border-gray-300'
              }`}
              required
              disabled={loading || !formData.beneficiaire_type}
            >
              <option value="">
                {!formData.beneficiaire_type 
                  ? "Sélectionner d'abord un type" 
                  : "Sélectionner un bénéficiaire"
                }
              </option>
              {filteredBeneficiaires.map(b => (
                <option key={b.id} value={b.id}>
                  {b.nom_complet || b.nom || `Bénéficiaire ${b.id}`}
                </option>
              ))}
            </select>
            {errors.beneficiaire_id && (
              <p className="mt-1 text-sm text-red-600">{errors.beneficiaire_id}</p>
            )}
            {formData.beneficiaire_type && filteredBeneficiaires.length === 0 && (
              <p className="mt-1 text-sm text-orange-600">
                Aucun {formData.beneficiaire_type === 'eleveur' ? 'éleveur' : 'coopérative'} disponible
              </p>
            )}
          </div>

          {/* Type d'aide */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type d'aide *
            </label>
            <input
              type="text"
              value={formData.type_aide}
              onChange={(e) => handleInputChange('type_aide', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.type_aide ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Ex: Aide à l'équipement, Formation, etc."
              required
              disabled={loading}
            />
            {errors.type_aide && (
              <p className="mt-1 text-sm text-red-600">{errors.type_aide}</p>
            )}
          </div>

          {/* Montant */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Montant (MAD) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.montant}
              onChange={(e) => handleInputChange('montant', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.montant ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="0.00"
              required
              disabled={loading}
            />
            {errors.montant && (
              <p className="mt-1 text-sm text-red-600">{errors.montant}</p>
            )}
          </div>

          {/* Date d'attribution */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date d'attribution *
            </label>
            <input
              type="date"
              value={formData.date_attribution}
              onChange={(e) => handleInputChange('date_attribution', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.date_attribution ? 'border-red-500' : 'border-gray-300'
              }`}
              required
              disabled={loading}
            />
            {errors.date_attribution && (
              <p className="mt-1 text-sm text-red-600">{errors.date_attribution}</p>
            )}
          </div>

          {/* Source */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Source
            </label>
            <input
              type="text"
              value={formData.source}
              onChange={(e) => handleInputChange('source', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Ex: Ministère, ONG, etc."
              disabled={loading}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            rows="3"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="Description détaillée de la subvention..."
            disabled={loading}
          />
        </div>

        {/* Boutons d'action */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            disabled={loading}
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg transition-all duration-200 ${
              loading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <Save className="h-4 w-4" />
            {loading ? 'En cours...' : (item ? 'Modifier' : 'Créer')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SubventionForm;