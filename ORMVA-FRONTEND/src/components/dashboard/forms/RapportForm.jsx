import React, { useState, useEffect } from 'react';
import { Save, X, FileText, Calendar, Filter, Download, AlertCircle } from 'lucide-react';

const RapportForm = ({ onSubmit, onClose, user, availableOptions = {} }) => {
  const [formData, setFormData] = useState({
    type: '',
    dateDebut: '',
    dateFin: '',
    province: '',
    commune: '',
    source: '', // Changé de 'zone' à 'source'
    espece: '',
    type_filter: '',
    annee: '',
    format: 'pdf'
  });
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [localOptions, setLocalOptions] = useState({
    provinces: [],
    communes: [],
    sources: [], // Ajouté sources
    especes: [],
    types: [],
    annees: [] // Ajouté années
  });

  const [optionsLoading, setOptionsLoading] = useState(false);

  // Utiliser les options passées depuis RapportsSection ou charger localement
  useEffect(() => {
    if (availableOptions && Object.keys(availableOptions).length > 0) {
      setLocalOptions(prevOptions => ({
        ...prevOptions,
        ...availableOptions
      }));
    }
  }, [availableOptions]);

  // Load available options based on report type
  useEffect(() => {
    if (formData.type) {
      loadAvailableOptions(formData.type);
    }
  }, [formData.type]);

  // Load available options from API
  const loadAvailableOptions = async (reportType) => {
    try {
      setOptionsLoading(true);
      setErrors(prev => ({ ...prev, options: '' }));
      
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8000';
      const token = localStorage.getItem('auth_token');

      // Load provinces for reports that need them
      if (['cooperatives', 'eleveurs'].includes(reportType)) {
        try {
          const provincesResponse = await fetch(`${baseUrl}/api/statistiques/options/provinces?type=${reportType}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          });

          if (provincesResponse.ok) {
            const provincesResult = await provincesResponse.json();
            if (provincesResult.success) {
              setLocalOptions(prev => ({
                ...prev,
                provinces: provincesResult.data || []
              }));
            }
          } else {
            console.error('Error loading provinces:', provincesResponse.status);
          }
        } catch (error) {
          console.error('Error loading provinces:', error);
        }
      }

      // Load sources for subventions reports (au lieu des zones)
      if (['subventions', 'aides-par-zone'].includes(reportType)) {
        try {
          const sourcesResponse = await fetch(`${baseUrl}/api/statistiques/options/sources`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          });

          if (sourcesResponse.ok) {
            const sourcesResult = await sourcesResponse.json();
            if (sourcesResult.success) {
              setLocalOptions(prev => ({
                ...prev,
                sources: sourcesResult.data || []
              }));
            }
          } else {
            console.error('Error loading sources:', sourcesResponse.status, sourcesResponse.statusText);
          }
        } catch (error) {
          console.error('Error loading sources:', error);
        }
      }

      // Load species for cheptel reports
      if (reportType === 'cheptel') {
        try {
          const especesResponse = await fetch(`${baseUrl}/api/statistiques/options/especes`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          });

          if (especesResponse.ok) {
            const especesResult = await especesResponse.json();
            if (especesResult.success) {
              setLocalOptions(prev => ({
                ...prev,
                especes: especesResult.data || []
              }));
            }
          } else {
            console.error('Error loading especes:', especesResponse.status, especesResponse.statusText);
          }
        } catch (error) {
          console.error('Error loading especes:', error);
        }
      }

      // Load types for subventions reports
      if (['subventions', 'aides-par-zone'].includes(reportType)) {
        try {
          const typesResponse = await fetch(`${baseUrl}/api/statistiques/options/types`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          });

          if (typesResponse.ok) {
            const typesResult = await typesResponse.json();
            if (typesResult.success) {
              setLocalOptions(prev => ({
                ...prev,
                types: typesResult.data || []
              }));
            }
          }
        } catch (error) {
          console.error('Error loading types:', error);
        }
      }

      // Load années for subventions reports
      if (['subventions', 'aides-par-zone'].includes(reportType)) {
        try {
          const anneesResponse = await fetch(`${baseUrl}/api/statistiques/options/annees`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          });

          if (anneesResponse.ok) {
            const anneesResult = await anneesResponse.json();
            if (anneesResult.success) {
              setLocalOptions(prev => ({
                ...prev,
                annees: anneesResult.data || []
              }));
            }
          }
        } catch (error) {
          console.error('Error loading années:', error);
        }
      }

      // Load communes for aides-par-zone and cooperatives
      if (['aides-par-zone', 'cooperatives', 'eleveurs'].includes(reportType)) {
        try {
          const communesResponse = await fetch(`${baseUrl}/api/statistiques/options/communes?type=${reportType}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          });

          if (communesResponse.ok) {
            const communesResult = await communesResponse.json();
            if (communesResult.success) {
              setLocalOptions(prev => ({
                ...prev,
                communes: communesResult.data || []
              }));
            }
          }
        } catch (error) {
          console.error('Error loading communes:', error);
        }
      }

    } catch (error) {
      setErrors(prev => ({ ...prev, options: error.message }));
    } finally {
      setOptionsLoading(false);
    }
  };

  // Get form configuration based on report type
  const getFormConfig = (reportType) => {
    const configs = {
      'cooperatives': {
        title: 'Rapport Coopératives',
        description: 'Statistiques des coopératives par province',
        fields: ['dateDebut', 'dateFin', 'province',],
        required: []
      },
      'subventions': {
        title: 'Statistiques Subventions', 
        description: 'Statistiques des subventions par source, type, année',
        fields: ['dateDebut', 'dateFin', 'source', 'type_filter', 'annee'], // Changé zone->source, ajouté annee
        required: []
      },
      'aides-par-zone': {
        title: 'Aides par Zone',
        description: 'Répartition des aides par zone géographique',
        fields: ['dateDebut', 'dateFin', 'commune', 'source', 'type_filter', 'annee'],
        required: []
      },
      'eleveurs': {
        title: 'Statistiques Éleveurs',
        description: 'Analyses des éleveurs par zone, commune, province',
        fields: ['dateDebut', 'dateFin', 'province', 'commune'],
        required: []
      },
      'cheptel': {
        title: 'Statistiques Cheptel',
        description: 'Analyses du cheptel par espèce',
        fields: ['dateDebut', 'dateFin', 'espece'],
        required: []
      },
      'overview': {
        title: 'Vue d\'ensemble',
        description: 'Statistiques générales du système',
        fields: ['dateDebut', 'dateFin'],
        required: []
      }
    };

    return configs[reportType] || {
      title: 'Rapport Personnalisé',
      description: 'Configuration personnalisée',
      fields: ['dateDebut', 'dateFin'],
      required: []
    };
  };

  const getAvailableReportTypes = () => {
    const reportTypes = {
      admin: [
        { value: 'overview', label: 'Vue d\'ensemble générale', description: 'Statistiques globales du système' },
        { value: 'eleveurs', label: 'Statistiques Éleveurs', description: 'Analyses par zone, commune, province' },
        { value: 'cheptel', label: 'Statistiques Cheptel', description: 'Analyses par espèce et région' },
        { value: 'cooperatives', label: 'Statistiques Coopératives', description: 'Analyses par province' },
        { value: 'subventions', label: 'Statistiques Subventions', description: 'Analyses par source, type, année' }
      ],
      agent_cooperative: [
        { value: 'cooperatives', label: 'Mes Coopératives', description: 'Coopératives que je gère par province' },
        { value: 'subventions', label: 'Mes Aides Attribuées', description: 'Aides que j\'ai attribuées par source et type' },
        { value: 'aides-par-zone', label: 'Aides par Zone', description: 'Répartition des aides par zone géographique' }
      ],
      agent_elevage: [
        { value: 'eleveurs', label: 'Statistiques Éleveurs', description: 'Données des éleveurs de ma zone' },
        { value: 'cheptel', label: 'Statistiques Cheptel', description: 'Données du cheptel de ma zone' }
      ]
    };
    
    return reportTypes[user?.role] || [];
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.type) {
      newErrors.type = 'Le type de rapport est requis';
    }
    
    if (formData.dateDebut && formData.dateFin) {
      const debut = new Date(formData.dateDebut);
      const fin = new Date(formData.dateFin);
      
      if (debut > fin) {
        newErrors.dateFin = 'La date de fin doit être postérieure à la date de début';
      }
      
      if (fin > new Date()) {
        newErrors.dateFin = 'La date de fin ne peut pas être dans le futur';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    
    try {
      const filters = {
        dateDebut: formData.dateDebut,
        dateFin: formData.dateFin,
        province: formData.province,
        commune: formData.commune,
        source: formData.source, // Changé de zone à source
        espece: formData.espece,
        type: formData.type_filter,
        annee: formData.annee // Ajouté année
      };

      const exportRequest = {
        type: formData.type,
        filters: filters,
        format: formData.format
      };

      await onSubmit(exportRequest);
      onClose();
      
    } catch (error) {
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }

    // Reset dependent fields when report type changes
    if (field === 'type') {
      setFormData(prev => ({
        ...prev,
        province: '',
        commune: '',
        source: '', // Changé de zone à source
        espece: '',
        type_filter: '',
        annee: ''
      }));
      // Reset options
      setLocalOptions({
        provinces: [],
        communes: [],
        sources: [], // Changé de zones à sources
        especes: [],
        types: [],
        annees: [] // Ajouté années
      });
    }

    // Reset commune when province changes
    if (field === 'province') {
      setFormData(prev => ({
        ...prev,
        commune: ''
      }));
    }
  };

  // Load communes when province changes
  const handleProvinceChange = async (value) => {
    handleInputChange('province', value);
    
    if (value && ['eleveurs', 'cooperatives'].includes(formData.type)) {
      try {
        setOptionsLoading(true);
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8000';
        const token = localStorage.getItem('auth_token');

        const response = await fetch(`${baseUrl}/api/statistiques/options/communes?province=${value}&type=${formData.type}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data) {
            setLocalOptions(prev => ({
              ...prev,
              communes: result.data
            }));
          }
        }
      } catch (error) {
        console.error('Erreur chargement communes:', error);
      } finally {
        setOptionsLoading(false);
      }
    }
  };

  // Render dynamic fields based on report type
  const renderDynamicFields = () => {
    if (!formData.type) return null;

    const config = getFormConfig(formData.type);
    const fields = config.fields;

    return (
      <div className="space-y-6">
        {/* Date fields */}
        {(fields.includes('dateDebut') || fields.includes('dateFin')) && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Période d'analyse (optionnel)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {fields.includes('dateDebut') && (
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Date de début
                  </label>
                  <input
                    type="date"
                    value={formData.dateDebut}
                    onChange={(e) => handleInputChange('dateDebut', e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 bg-white"
                  />
                </div>
              )}
              {fields.includes('dateFin') && (
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Date de fin
                  </label>
                  <input
                    type="date"
                    value={formData.dateFin}
                    onChange={(e) => handleInputChange('dateFin', e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className={`w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 bg-white ${
                      errors.dateFin ? 'border-red-500 bg-red-50' : ''
                    }`}
                  />
                  {errors.dateFin && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.dateFin}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Geographic filters */}
        {(fields.includes('province') || fields.includes('commune')) && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtres géographiques (optionnel)
            </h3>
            
            {/* Province field */}
            {fields.includes('province') && (
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Province</label>
                <select
                  value={formData.province}
                  onChange={(e) => handleProvinceChange(e.target.value)}
                  disabled={optionsLoading}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white disabled:bg-gray-100"
                >
                  <option value="">Toutes les provinces</option>
                  {localOptions.provinces.map(province => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
                {optionsLoading && (
                  <p className="text-sm text-gray-500">Chargement des provinces...</p>
                )}
              </div>
            )}

            {/* Commune field */}
            {fields.includes('commune') && (
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">Commune</label>
                <select
                  value={formData.commune}
                  onChange={(e) => handleInputChange('commune', e.target.value)}
                  disabled={optionsLoading || (['eleveurs', 'cooperatives'].includes(formData.type) && !formData.province)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white disabled:bg-gray-100"
                >
                  <option value="">Toutes les communes</option>
                  {localOptions.communes.map(commune => (
                    <option key={commune} value={commune}>
                      {commune}
                    </option>
                  ))}
                </select>
                {optionsLoading && (
                  <p className="text-sm text-gray-500">Chargement des communes...</p>
                )}
                {['eleveurs', 'cooperatives'].includes(formData.type) && !formData.province && (
                  <p className="text-sm text-gray-500">
                    Sélectionnez d'abord une province pour voir les communes
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Source filter for subventions (remplace zone) */}
        {fields.includes('source') && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtres par source de financement (optionnel)
            </h3>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Source de financement</label>
              <select
                value={formData.source}
                onChange={(e) => handleInputChange('source', e.target.value)}
                disabled={optionsLoading}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white disabled:bg-gray-100"
              >
                <option value="">Toutes les sources</option>
                {localOptions.sources.map(source => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
              {optionsLoading && (
                <p className="text-sm text-gray-500">Chargement des sources...</p>
              )}
              {localOptions.sources.length === 0 && !optionsLoading && ['subventions', 'aides-par-zone'].includes(formData.type) && (
                <p className="text-sm text-yellow-600">Aucune source trouvée dans la base de données</p>
              )}
            </div>
          </div>
        )}

        {/* Species filter for cheptel */}
        {fields.includes('espece') && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtres par espèce (optionnel)
            </h3>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Espèce</label>
              <select
                value={formData.espece}
                onChange={(e) => handleInputChange('espece', e.target.value)}
                disabled={optionsLoading}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white disabled:bg-gray-100"
              >
                <option value="">Toutes les espèces</option>
                {localOptions.especes.map(espece => (
                  <option key={espece} value={espece}>
                    {espece}
                  </option>
                ))}
              </select>
              {optionsLoading && (
                <p className="text-sm text-gray-500">Chargement des espèces...</p>
              )}
              {localOptions.especes.length === 0 && !optionsLoading && formData.type === 'cheptel' && (
                <p className="text-sm text-yellow-600">Aucune espèce trouvée dans la base de données</p>
              )}
            </div>
          </div>
        )}

        {/* Type filter for subventions */}
        {fields.includes('type_filter') && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtres par type (optionnel)
            </h3>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Type d'aide</label>
              <select
                value={formData.type_filter}
                onChange={(e) => handleInputChange('type_filter', e.target.value)}
                disabled={optionsLoading}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white disabled:bg-gray-100"
              >
                <option value="">Tous les types</option>
                {localOptions.types.map(type => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {optionsLoading && (
                <p className="text-sm text-gray-500">Chargement des types...</p>
              )}
            </div>
          </div>
        )}

        {/* Année filter for subventions */}
        {fields.includes('annee') && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtres par année (optionnel)
            </h3>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">Année</label>
              <select
                value={formData.annee}
                onChange={(e) => handleInputChange('annee', e.target.value)}
                disabled={optionsLoading}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white disabled:bg-gray-100"
              >
                <option value="">Toutes les années</option>
                {localOptions.annees.map(annee => (
                  <option key={annee} value={annee}>
                    {annee}
                  </option>
                ))}
              </select>
              {optionsLoading && (
                <p className="text-sm text-gray-500">Chargement des années...</p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (!user) {
    return (
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 text-center">
        <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Utilisateur non connecté</h2>
        <p className="text-gray-600 mb-6">Veuillez vous reconnecter pour accéder aux rapports.</p>
        <button
          onClick={onClose}
          className="px-6 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-colors"
        >
          Fermer
        </button>
      </div>
    );
  }

  const availableTypes = getAvailableReportTypes();

  if (availableTypes.length === 0) {
    return (
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 text-center">
        <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Accès non autorisé</h2>
        <p className="text-gray-600 mb-6">Vous n'avez accès à aucun type de rapport.</p>
        <button
          onClick={onClose}
          className="px-6 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-colors"
        >
          Fermer
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between p-8 border-b border-gray-200 bg-gradient-to-r from-emerald-50 to-teal-50">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-100 rounded-2xl">
            <FileText className="h-8 w-8 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Générer un Rapport</h2>
            <p className="text-gray-600 mt-1">
              Configurez les paramètres de votre rapport statistique personnalisé
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-3 hover:bg-gray-100 rounded-2xl transition-colors"
          type="button"
        >
          <X className="h-6 w-6 text-gray-500" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        {/* Global error messages */}
        {errors.submit && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-center gap-2 text-red-800">
              <AlertCircle className="h-5 w-5" />
              <span className="font-medium">{errors.submit}</span>
            </div>
          </div>
        )}

        {/* Options loading error */}
        {errors.options && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <div className="flex items-center gap-2 text-yellow-800">
              <AlertCircle className="h-5 w-5" />
              <span className="font-medium">{errors.options}</span>
            </div>
          </div>
        )}

        {/* Report Type Selection */}
        <div className="space-y-3">
          <label className="block text-lg font-bold text-gray-800">
            <FileText className="inline h-5 w-5 mr-2" />
            Type de rapport *
          </label>
          <select
            value={formData.type}
            onChange={(e) => handleInputChange('type', e.target.value)}
            className={`w-full px-4 py-4 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 bg-gray-50 focus:bg-white text-lg ${
              errors.type ? 'border-red-500 bg-red-50' : ''
            }`}
            required
          >
            <option value="">Sélectionner un type de rapport</option>
            {availableTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          
          {/* Description of selected report */}
          {formData.type && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <p className="text-emerald-800 font-medium">
                {availableTypes.find(t => t.value === formData.type)?.description}
              </p>
            </div>
          )}
          
          {errors.type && (
            <p className="text-sm text-red-600 flex items-center gap-1">
              <AlertCircle className="h-4 w-4" />
              {errors.type}
            </p>
          )}
        </div>

        {/* Dynamic Fields Based on Report Type */}
        {renderDynamicFields()}

        {/* Export Format */}
        <div className="space-y-4">
          <label className="block text-lg font-bold text-gray-800">
            <Download className="inline h-5 w-5 mr-2" />
            Format d'export *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer hover:border-emerald-300 transition-colors bg-white ${
              formData.format === 'pdf' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-300'
            }`}>
              <input
                type="radio"
                name="format"
                value="pdf"
                checked={formData.format === 'pdf'}
                onChange={(e) => handleInputChange('format', e.target.value)}
                className="w-5 h-5 text-emerald-600 focus:ring-emerald-500"
              />
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <FileText className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <span className="text-lg font-semibold text-gray-800">PDF</span>
                  <p className="text-sm text-gray-600">Format portable, idéal pour l'impression</p>
                </div>
              </div>
            </label>
            <label className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer hover:border-emerald-300 transition-colors bg-white ${
              formData.format === 'excel' ? 'border-emerald-500 bg-emerald-50' : 'border-gray-300'
            }`}>
              <input
                type="radio"
                name="format"
                value="excel"
                checked={formData.format === 'excel'}
                onChange={(e) => handleInputChange('format', e.target.value)}
                className="w-5 h-5 text-emerald-600 focus:ring-emerald-500"
              />
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <Download className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <span className="text-lg font-semibold text-gray-800">Excel</span>
                  <p className="text-sm text-gray-600">Format tableur pour analyse avancée</p>
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4 pt-8 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading || !formData.type}
            className="flex-1 flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-xl transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                Génération en cours...
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                Générer le rapport
              </>
            )}
          </button>
        </div>
      </form>
    </>
  );
};

export default RapportForm;