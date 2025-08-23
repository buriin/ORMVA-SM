import React, { useState, useEffect, useCallback } from 'react';
import { X, Search, UserPlus, AlertCircle, CheckCircle, ArrowLeft, User, MapPin, Phone, CreditCard } from 'lucide-react';
import { cooperativeMembresService } from '../../../services/api';

const CooperativeMembreForm = ({ 
  cooperative, 
  onClose, 
  onSuccess, 
  mode = 'add'
}) => {
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [eleveursDisponibles, setEleveursDisponibles] = useState([]);
  const [selectedEleveur, setSelectedEleveur] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [formData, setFormData] = useState({
    eleveur_id: ''
  });
  // eslint-disable-next-line no-unused-vars
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });

  // Fonction pour charger les éleveurs disponibles avec useCallback
  const fetchEleveursDisponibles = useCallback(async (search = '') => {
    if (!cooperative?.id) return;

    try {
      setSearchLoading(true);
      const result = await cooperativeMembresService.getEleveursDisponibles(cooperative.id, {
        search,
        limit: 50
      });

      if (result.success) {
        setEleveursDisponibles(result.data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des éleveurs:', error);
      setMessage({ type: 'error', text: 'Erreur lors du chargement des éleveurs' });
    } finally {
      setSearchLoading(false);
    }
  }, [cooperative?.id]);

  // Charger les éleveurs disponibles au début
  useEffect(() => {
    fetchEleveursDisponibles();
  }, [fetchEleveursDisponibles]);

  // Recherche d'éleveurs avec debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEleveursDisponibles(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, fetchEleveursDisponibles]);

  const handleEleveurSelection = (eleveur) => {
    setSelectedEleveur(eleveur);
    setFormData(prev => ({
      ...prev,
      eleveur_id: eleveur.id
    }));
    setMessage({ type: '', text: '' }); // Clear any previous messages
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.eleveur_id) {
      newErrors.eleveur_id = 'Veuillez sélectionner un éleveur';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      setMessage({ type: 'error', text: 'Veuillez sélectionner un éleveur' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const result = await cooperativeMembresService.ajouterMembre(cooperative.id, formData);

      if (result.success) {
        setMessage({ type: 'success', text: result.message || 'Membre ajouté avec succès' });
        setTimeout(() => {
          onSuccess?.(result.data);
          onClose();
        }, 1500);
      } else {
        setMessage({ type: 'error', text: result.message || 'Erreur lors de l\'ajout du membre' });
        if (result.errors) {
          setErrors(result.errors);
        }
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Une erreur est survenue lors de l\'opération' });
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedEleveur(null);
    setFormData({ eleveur_id: '' });
    setErrors({});
    setMessage({ type: '', text: '' });
  };

  const renderEleveurSelection = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Rechercher un éleveur
        </label>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Tapez le nom, CIN ou numéro de téléphone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50 focus:bg-white"
          />
          {searchLoading && (
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
        <div className="max-h-96 overflow-y-auto">
          {eleveursDisponibles.length === 0 ? (
            <div className="p-8 text-center">
              <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">
                {searchTerm ? 'Aucun éleveur trouvé' : 'Aucun éleveur disponible'}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                {searchTerm ? 'Essayez une autre recherche' : 'Tous les éleveurs sont déjà membres'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {eleveursDisponibles.map((eleveur) => (
                <div
                  key={eleveur.id}
                  onClick={() => handleEleveurSelection(eleveur)}
                  className="p-4 hover:bg-white cursor-pointer transition-all duration-200 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 text-lg">
                            {eleveur.nom_complet}
                          </h4>
                        </div>
                      </div>
                      <div className="ml-13 space-y-1">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <CreditCard className="w-4 h-4" />
                          <span>CIN: {eleveur.cin}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="w-4 h-4" />
                          <span>{eleveur.telephone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>{eleveur.commune}, {eleveur.province}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-blue-600">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderConfirmation = () => (
    <div className="space-y-6">
      {selectedEleveur && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-blue-900 text-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Éleveur sélectionné
            </h4>
            <button
              type="button"
              onClick={handleBack}
              className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" />
              Modifier
            </button>
          </div>
          
          <div className="bg-white rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-lg">{selectedEleveur.nom_complet}</p>
                <p className="text-sm text-gray-600">Éleveur sélectionné</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-gray-100">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <CreditCard className="w-4 h-4 text-gray-400" />
                <span className="font-medium">CIN:</span>
                <span>{selectedEleveur.cin}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Phone className="w-4 h-4 text-gray-400" />
                <span className="font-medium">Téléphone:</span>
                <span>{selectedEleveur.telephone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700 md:col-span-2">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="font-medium">Localisation:</span>
                <span>{selectedEleveur.commune}, {selectedEleveur.province}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-green-50 border border-green-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <h4 className="font-semibold text-green-900">Prêt à ajouter</h4>
        </div>
        <p className="text-sm text-green-700">
          Cliquez sur "Ajouter le membre" pour confirmer l'ajout de cet éleveur à la coopérative.
        </p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <UserPlus className="w-6 h-6 text-blue-600" />
                </div>
                Ajouter un membre
              </h3>
              {cooperative && (
                <p className="text-sm text-gray-600 mt-2 ml-14">
                  Coopérative: <span className="font-semibold text-gray-800">{cooperative.nom}</span>
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-xl transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="text-center mb-6">
            <h4 className="text-lg font-semibold text-gray-900">
              {!selectedEleveur ? 'Sélectionner un éleveur' : 'Confirmer l\'ajout'}
            </h4>
            <p className="text-sm text-gray-600 mt-1">
              {!selectedEleveur 
                ? 'Recherchez et sélectionnez l\'éleveur à ajouter à la coopérative'
                : 'Vérifiez les informations et confirmez l\'ajout du membre'
              }
            </p>
          </div>

          {/* Message */}
          {message.text && (
            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
              message.type === 'success' 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
              )}
              <span className="font-medium">{message.text}</span>
            </div>
          )}

          {/* Content */}
          <div className="mb-8">
            {!selectedEleveur && renderEleveurSelection()}
            {selectedEleveur && renderConfirmation()}
          </div>

          {/* Actions */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <div>
              {selectedEleveur && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Retour
                </button>
              )}
            </div>
            
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium"
              >
                Annuler
              </button>
              {selectedEleveur && (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium shadow-lg hover:shadow-xl"
                >
                  {loading && (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  )}
                  Ajouter le membre
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CooperativeMembreForm;