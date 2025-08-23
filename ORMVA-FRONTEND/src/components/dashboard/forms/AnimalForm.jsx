import React, { useState } from 'react';
import { Save, X, AlertCircle } from 'lucide-react';

const AnimalForm = ({ item, eleveurs = [], onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    espece: item?.espece || '',
    race: item?.race || '',
    nombre: item?.nombre || 1,
    eleveur_id: item?.eleveur_id || '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Nettoyer les erreurs quand on modifie un champ
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.eleveur_id) {
      newErrors.eleveur_id = 'L\'éleveur est obligatoire';
    }

    if (!formData.espece.trim()) {
      newErrors.espece = 'L\'espèce est obligatoire';
    }

    if (!formData.nombre || formData.nombre < 1) {
      newErrors.nombre = 'Le nombre doit être au moins 1';
    }

    if (formData.nombre > 10000) {
      newErrors.nombre = 'Le nombre ne peut pas dépasser 10000';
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
      // Nettoyer les données avant envoi
      const cleanedData = {
        eleveur_id: parseInt(formData.eleveur_id),
        espece: formData.espece.trim(),
        race: formData.race.trim() || null,
        nombre: parseInt(formData.nombre)
      };

      await onSubmit(cleanedData);
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      
      // Gérer les erreurs de validation du serveur
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        setErrors({ 
          general: error.response?.data?.message || 'Une erreur est survenue' 
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">
          {item ? 'Modifier Animal' : 'Nouvel Animal'}
        </h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          disabled={loading}
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {/* Erreur générale */}
        {errors.general && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <span className="text-red-700">{errors.general}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Éleveur */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Éleveur *
            </label>
            <select
              value={formData.eleveur_id}
              onChange={(e) => handleInputChange('eleveur_id', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.eleveur_id ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              required
              disabled={loading}
            >
              <option value="">Sélectionner un éleveur</option>
              {Array.isArray(eleveurs) && eleveurs.map(eleveur => (
                <option key={eleveur.id} value={eleveur.id}>
                  {eleveur.nom_complet} ({eleveur.cin})
                </option>
              ))}
            </select>
            {errors.eleveur_id && (
              <p className="mt-1 text-sm text-red-600">{errors.eleveur_id}</p>
            )}
          </div>

          {/* Espèce */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Espèce *
            </label>
            <input
              type="text"
              value={formData.espece}
              onChange={(e) => handleInputChange('espece', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.espece ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="Ex: Bovin, Ovin, Caprin..."
              required
              disabled={loading}
              maxLength={50}
            />
            {errors.espece && (
              <p className="mt-1 text-sm text-red-600">{errors.espece}</p>
            )}
          </div>

          {/* Race */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Race
            </label>
            <input
              type="text"
              value={formData.race}
              onChange={(e) => handleInputChange('race', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.race ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="Ex: Holstein, Montbéliarde..."
              disabled={loading}
              maxLength={50}
            />
            {errors.race && (
              <p className="mt-1 text-sm text-red-600">{errors.race}</p>
            )}
          </div>

          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre *
            </label>
            <input
              type="number"
              value={formData.nombre}
              onChange={(e) => handleInputChange('nombre', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.nombre ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              min="1"
              max="10000"
              required
              disabled={loading}
            />
            {errors.nombre && (
              <p className="mt-1 text-sm text-red-600">{errors.nombre}</p>
            )}
          </div>
        </div>

        {/* Boutons */}
        <div className="flex justify-end gap-3 pt-4">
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
            className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="h-4 w-4" />
            {loading ? 'En cours...' : (item ? 'Modifier' : 'Créer')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AnimalForm;