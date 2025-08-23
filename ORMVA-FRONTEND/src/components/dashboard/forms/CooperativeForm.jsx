import React, { useState } from 'react';
import { Save, X, AlertCircle, Loader2 } from 'lucide-react';

const CooperativeForm = ({ item, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    nom: item?.nom || '',
    responsable: item?.responsable || '',
    telephone: item?.telephone || '',
    adresse: item?.adresse || '',
    commune: item?.commune || '',
    province: item?.province || '',
    date_creation: item?.date_creation || new Date().toISOString().split('T')[0]
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Nettoyer les erreurs quand on modifie un champ
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validation du nom
    if (!formData.nom.trim()) {
      newErrors.nom = 'Le nom de la coopérative est obligatoire';
    } else if (formData.nom.trim().length < 3) {
      newErrors.nom = 'Le nom doit contenir au moins 3 caractères';
    } else if (formData.nom.trim().length > 150) {
      newErrors.nom = 'Le nom ne peut pas dépasser 150 caractères';
    }

    // Validation du responsable
    if (!formData.responsable.trim()) {
      newErrors.responsable = 'Le nom du responsable est obligatoire';
    } else if (formData.responsable.trim().length < 3) {
      newErrors.responsable = 'Le nom du responsable doit contenir au moins 3 caractères';
    } else if (formData.responsable.trim().length > 150) {
      newErrors.responsable = 'Le nom du responsable ne peut pas dépasser 150 caractères';
    }

    // Validation du téléphone
    if (!formData.telephone.trim()) {
      newErrors.telephone = 'Le téléphone est obligatoire';
    } else {
      const phoneRegex = /^[0-9\s\-+()]{10,20}$/;
      if (!phoneRegex.test(formData.telephone.trim())) {
        newErrors.telephone = 'Format de téléphone invalide (10-20 caractères, chiffres, espaces, -, +, () autorisés)';
      }
    }

    // Validation de la date de création
    if (!formData.date_creation) {
      newErrors.date_creation = 'La date de création est obligatoire';
    } else {
      const selectedDate = new Date(formData.date_creation);
      const today = new Date();
      today.setHours(23, 59, 59, 999); // Fin de journée
      
      if (selectedDate > today) {
        newErrors.date_creation = 'La date de création ne peut pas être dans le futur';
      }
    }

    // Validation optionnelle des autres champs
    if (formData.adresse && formData.adresse.length > 255) {
      newErrors.adresse = 'L\'adresse ne peut pas dépasser 255 caractères';
    }

    if (formData.commune && formData.commune.length > 100) {
      newErrors.commune = 'La commune ne peut pas dépasser 100 caractères';
    }

    if (formData.province && formData.province.length > 100) {
      newErrors.province = 'La province ne peut pas dépasser 100 caractères';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation côté client
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      // Nettoyer les données avant envoi
      const cleanedData = {
        nom: formData.nom.trim(),
        responsable: formData.responsable.trim(),
        telephone: formData.telephone.trim(),
        adresse: formData.adresse.trim() || null,
        commune: formData.commune.trim() || null,
        province: formData.province.trim() || null,
        date_creation: formData.date_creation
      };

      console.log('📤 Envoi des données:', cleanedData);

      await onSubmit(cleanedData);
      
      // Si on arrive ici, c'est que la soumission a réussi
      console.log('✅ Coopérative sauvegardée avec succès');
      
    } catch (error) {
      console.error('❌ Erreur lors de la soumission:', error);
      
      // Gestion des erreurs de validation du serveur
      if (error.response?.status === 422 && error.response?.data?.errors) {
        console.log('🔍 Erreurs de validation serveur:', error.response.data.errors);
        setErrors(error.response.data.errors);
      } else if (error.response?.data?.message) {
        setErrors({ 
          general: error.response.data.message
        });
      } else if (error.message) {
        setErrors({ 
          general: error.message
        });
      } else {
        setErrors({ 
          general: 'Une erreur inattendue est survenue'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && !loading) {
      onClose();
    }
  };

  return (
    <div onKeyDown={handleKeyDown}>
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">
          {item ? 'Modifier la Coopérative' : 'Nouvelle Coopérative'}
        </h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          disabled={loading}
          type="button"
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {/* Erreur générale */}
        {errors.general && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="text-red-700 font-medium">Erreur</span>
              <p className="text-red-600 text-sm mt-1">{errors.general}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Nom */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom de la coopérative *
            </label>
            <input
              type="text"
              value={formData.nom}
              onChange={(e) => handleInputChange('nom', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                errors.nom ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="Ex: Coopérative Laitière Al Amal"
              required
              disabled={loading}
              maxLength={150}
              autoFocus
            />
            {errors.nom && (
              <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {Array.isArray(errors.nom) ? errors.nom[0] : errors.nom}
              </p>
            )}
          </div>

          {/* Responsable */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom du responsable *
            </label>
            <input
              type="text"
              value={formData.responsable}
              onChange={(e) => handleInputChange('responsable', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                errors.responsable ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="Ex: Ahmed Benali"
              required
              disabled={loading}
              maxLength={150}
            />
            {errors.responsable && (
              <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {Array.isArray(errors.responsable) ? errors.responsable[0] : errors.responsable}
              </p>
            )}
          </div>

          {/* Téléphone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Téléphone *
            </label>
            <input
              type="tel"
              value={formData.telephone}
              onChange={(e) => handleInputChange('telephone', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                errors.telephone ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="Ex: +212 6 12 34 56 78"
              required
              disabled={loading}
              maxLength={20}
            />
            {errors.telephone && (
              <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {Array.isArray(errors.telephone) ? errors.telephone[0] : errors.telephone}
              </p>
            )}
          </div>

          {/* Date Création */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date de création *
            </label>
            <input
              type="date"
              value={formData.date_creation}
              onChange={(e) => handleInputChange('date_creation', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                errors.date_creation ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              required
              disabled={loading}
              max={new Date().toISOString().split('T')[0]}
            />
            {errors.date_creation && (
              <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {Array.isArray(errors.date_creation) ? errors.date_creation[0] : errors.date_creation}
              </p>
            )}
          </div>

          {/* Commune */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Commune
              <span className="text-gray-400 text-xs ml-1">(optionnel)</span>
            </label>
            <input
              type="text"
              value={formData.commune}
              onChange={(e) => handleInputChange('commune', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                errors.commune ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="Ex: Agadir"
              disabled={loading}
              maxLength={100}
            />
            {errors.commune && (
              <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {Array.isArray(errors.commune) ? errors.commune[0] : errors.commune}
              </p>
            )}
          </div>

          {/* Province */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Province
              <span className="text-gray-400 text-xs ml-1">(optionnel)</span>
            </label>
            <input
              type="text"
              value={formData.province}
              onChange={(e) => handleInputChange('province', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${
                errors.province ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="Ex: Agadir-Ida-Ou-Tanane"
              disabled={loading}
              maxLength={100}
            />
            {errors.province && (
              <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {Array.isArray(errors.province) ? errors.province[0] : errors.province}
              </p>
            )}
          </div>
        </div>

        {/* Adresse */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Adresse complète
            <span className="text-gray-400 text-xs ml-1">(optionnel)</span>
          </label>
          <textarea
            value={formData.adresse}
            onChange={(e) => handleInputChange('adresse', e.target.value)}
            rows="3"
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors resize-none ${
              errors.adresse ? 'border-red-300 bg-red-50' : 'border-gray-300'
            }`}
            placeholder="Adresse complète de la coopérative..."
            disabled={loading}
            maxLength={255}
          />
          <div className="flex justify-between items-center mt-1">
            {errors.adresse ? (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {Array.isArray(errors.adresse) ? errors.adresse[0] : errors.adresse}
              </p>
            ) : (
              <span></span>
            )}
            <span className="text-xs text-gray-400">
              {formData.adresse.length}/255
            </span>
          </div>
        </div>

        {/* Information d'aide */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-blue-600 text-xs font-bold">i</span>
            </div>
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">Informations importantes :</p>
              <ul className="space-y-1 text-blue-700">
                <li>• Les champs marqués d'un astérisque (*) sont obligatoires</li>
                <li>• Le nom de la coopérative doit être unique</li>
                <li>• La date de création ne peut pas être dans le futur</li>
                <li>• Le téléphone doit contenir entre 10 et 20 caractères</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Boutons */}
        <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {item ? 'Modification...' : 'Création...'}
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {item ? 'Modifier' : 'Créer'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CooperativeForm;