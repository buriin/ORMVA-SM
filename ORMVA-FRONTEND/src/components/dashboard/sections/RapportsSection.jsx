import React, { useState, useEffect, useCallback } from 'react';
import { 
  FileText, 
  Download, 
  BarChart3, 
  Users, 
  PawPrint, 
  Building2, 
  DollarSign, 
  TrendingUp, 
  Plus, 
  AlertCircle, 
  RefreshCw,
  PieChart,
  Calculator,
  Filter,
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { statistiqueService } from '../../../services/api';
import RapportForm from '../forms/RapportForm';

const RapportsSection = ({ user }) => {
  const [activeTab, setActiveTab] = useState('');
  const [reportData, setReportData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showRapportForm, setShowRapportForm] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    dateDebut: '',
    dateFin: '',
    zone: '',
    type: '',
    groupBy: 'province', // Pour éleveurs : province ou commune
    analysisType: 'source' // MODIFIÉ: source par défaut au lieu de zone
  });

  // Couleurs professionnelles pour les graphiques
  const COLORS = ['#059669', '#0F766E', '#0E7490', '#0C4A6E', '#1E40AF', '#7C3AED', '#BE185D', '#DC2626'];

  // Mapping des icônes
  const iconMap = {
    users: Users,
    pawPrint: PawPrint,
    building2: Building2,
    dollarSign: DollarSign,
    trendingUp: TrendingUp,
    barChart3: BarChart3,
    pieChart: PieChart,
    calculator: Calculator
  };

  // Définir les rapports disponibles selon la documentation
  const getAvailableReports = (role) => {
    const allReports = {
      // Administrateur - Accès à tous les rapports statistiques
      admin: [
        { id: 'overview', title: 'Vue d\'ensemble', icon: BarChart3, description: 'Statistiques générales du système' },
        { id: 'eleveurs', title: 'Statistiques Éleveurs', icon: Users, description: 'Analyses des éleveurs par zone, commune, province' },
        { id: 'cheptel', title: 'Statistiques Cheptel', icon: PawPrint, description: 'Analyses du cheptel par espèce et région' },
        { id: 'cooperatives', title: 'Statistiques Coopératives', icon: Building2, description: 'Analyses des coopératives par province/secteur' },
        { id: 'subventions', title: 'Statistiques Subventions', icon: DollarSign, description: 'Analyses des aides par source, type, année' } // MODIFIÉ: source au lieu de zone
      ],
      
      // Agent Coopératives - Génère rapports coopératives et aides
      agent_cooperative: [
        { id: 'cooperatives', title: 'Mes Coopératives', icon: Building2, description: 'Statistiques des coopératives que je gère' },
        { id: 'aides-attribuees', title: 'Mes Aides Attribuées', icon: DollarSign, description: 'Statistiques des aides par source, type, année' }, // MODIFIÉ: source au lieu de type
        { id: 'aides-par-beneficiaire', title: 'Aides par Bénéficiaire', icon: BarChart3, description: 'Répartition des aides par éleveur/coopérative' }
      ],
      
      // Agent Élevage - Consulte rapports éleveurs et cheptel
      agent_elevage: [
        { id: 'eleveurs', title: 'Statistiques Éleveurs', icon: Users, description: 'Consultation des statistiques éleveurs' },
        { id: 'cheptel', title: 'Statistiques Cheptel', icon: PawPrint, description: 'Consultation des analyses du cheptel' }
      ]
    };

    return allReports[role] || [];
  };

  const availableReports = getAvailableReports(user?.role);

  const loadReportData = useCallback(async (reportType) => {
    if (!reportType || !user) return;

    setLoading(true);
    setError('');
    
    try {
      console.log('Chargement des données pour:', reportType, 'avec filtres:', filters);
      
      let response;
      switch (reportType) {
        case 'overview':
          response = await statistiqueService.getOverview(filters);
          break;
        case 'eleveurs':
          response = await statistiqueService.getEleveurs(filters);
          break;
        case 'cheptel':
          response = await statistiqueService.getCheptel(filters);
          break;
        case 'cooperatives':
          response = await statistiqueService.getCooperatives(filters);
          break;
        case 'subventions':
          response = await statistiqueService.getSubventions(filters);
          break;
        case 'aides-attribuees':
          response = await statistiqueService.getAidesAttribuees(filters);
          break;
        case 'aides-par-beneficiaire':
          response = await statistiqueService.getAidesParBeneficiaire(filters);
          break;
        default:
          response = await statistiqueService.getStatistiques(reportType, filters);
      }
      
      console.log('Réponse API:', response);
      
      if (response && (response.data || response.stats || response.chartData)) {
        setReportData(response);
      } else {
        console.warn('Données vides ou structure inattendue:', response);
        setError('Aucune donnée disponible pour ce rapport.');
        setReportData({});
      }
      
    } catch (error) {
      console.error('Erreur chargement rapport:', error);
      setError(error.message || 'Erreur lors du chargement des statistiques. Veuillez réessayer.');
      setReportData({});
    } finally {
      setLoading(false);
    }
  }, [filters, user]);

  useEffect(() => {
    if (availableReports.length > 0 && !activeTab) {
      const firstReport = availableReports[0];
      console.log('Initialisation onglet actif:', firstReport.id);
      setActiveTab(firstReport.id);
    }
  }, [availableReports, activeTab]);

  useEffect(() => {
    if (activeTab && user) {
      const validTabs = availableReports.map(r => r.id);
      if (validTabs.includes(activeTab)) {
        console.log('Chargement données pour onglet:', activeTab);
        loadReportData(activeTab);
      } else {
        console.warn('Onglet invalide:', activeTab, 'Onglets valides:', validTabs);
      }
    }
  }, [activeTab, user, loadReportData, availableReports]);

  const handleGenerateReport = async (reportRequest) => {
    try {
      console.log('🚀 Début génération rapport:', reportRequest);
      setShowRapportForm(false);
      setLoading(true);
      setError('');
      
      const result = await statistiqueService.exportReport(
        reportRequest.type,
        reportRequest.filters,
        reportRequest.format
      );
      
      console.log('✅ Rapport généré avec succès:', result);
      
    } catch (error) {
      console.error('❌ Erreur génération rapport:', error);
      setError(error.message || 'Erreur lors de la génération du rapport');
    } finally {
      setLoading(false);
    }
  };

  const exportCurrentReport = async (format = 'pdf') => {
    if (!activeTab) {
      setError('Aucun rapport sélectionné pour l\'export');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      console.log('📤 Export rapport courant:', { activeTab, filters, format });
      
      await statistiqueService.exportReport(activeTab, filters, format);
      
    } catch (error) {
      console.error('❌ Erreur export:', error);
      setError(error.message || 'Erreur lors de l\'export du rapport');
    } finally {
      setLoading(false);
    }
  };

  const renderChart = (data, type = 'line') => {
    if (!data || data.length === 0) {
      return (
        <div className="text-center text-gray-500 py-12">
          <BarChart3 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-lg font-medium">Aucune donnée graphique disponible</p>
          <p className="text-sm text-gray-400 mt-1">Les données apparaîtront ici une fois chargées</p>
        </div>
      );
    }

    try {
      const commonProps = {
        width: "100%",
        height: 400
      };

      switch (type) {
        case 'line':
          return (
            <ResponsiveContainer {...commonProps}>
              <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  stroke="#6B7280"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  stroke="#6B7280"
                />
                <Tooltip 
                  formatter={(value, name) => [
                    typeof value === 'number' ? value.toLocaleString() : value, 
                    name
                  ]}
                  contentStyle={{
                    backgroundColor: '#F9FAFB',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke={COLORS[0]} 
                  strokeWidth={3}
                  dot={{ fill: COLORS[0], strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: COLORS[0], strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          );

        case 'bar':
          return (
            <ResponsiveContainer {...commonProps}>
              <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  stroke="#6B7280"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  stroke="#6B7280"
                />
                <Tooltip 
                  formatter={(value, name) => [
                    typeof value === 'number' ? value.toLocaleString() : value, 
                    name
                  ]}
                  contentStyle={{
                    backgroundColor: '#F9FAFB',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="value" 
                  fill={COLORS[0]}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          );

        case 'pie':
          return (
            <ResponsiveContainer {...commonProps}>
              <RechartsPieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name) => [
                    typeof value === 'number' ? value.toLocaleString() : value, 
                    name
                  ]}
                  contentStyle={{
                    backgroundColor: '#F9FAFB',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
          );

        default:
          console.warn('Type de graphique non supporté:', type);
          return (
            <div className="text-center text-gray-500 py-12">
              <AlertCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-lg font-medium">Type de graphique non supporté: {type}</p>
            </div>
          );
      }
    } catch (error) {
      console.error('Erreur rendu graphique:', error);
      return (
        <div className="text-center text-red-500 py-12">
          <AlertCircle className="h-16 w-16 text-red-300 mx-auto mb-4" />
          <p className="text-lg font-medium">Erreur lors du rendu du graphique</p>
          <p className="text-sm text-red-400 mt-1">{error.message}</p>
        </div>
      );
    }
  };

  // Fonction pour afficher uniquement le total des éleveurs
  const renderSimpleStats = (stats) => {
    if (!stats || stats.length === 0) return null;

    // Pour les éleveurs, on affiche seulement le total
    if (activeTab === 'eleveurs') {
      const totalEleveurs = stats.find(stat => stat.title.toLowerCase().includes('total') || stat.key === 'total');
      if (!totalEleveurs) return null;

      return (
        <div className="grid grid-cols-1 md:grid-cols-1 xl:grid-cols-1 gap-6 mb-8">
          <div className="group bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 hover:border-emerald-200 text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600">
                <Users className="h-12 w-12 text-white" />
              </div>
            </div>
            <p className="text-lg font-semibold text-gray-600 uppercase tracking-wide mb-2">
              Total des Éleveurs
            </p>
            <p className="text-5xl font-bold text-gray-900 mb-1">
              {typeof totalEleveurs.value === 'number' ? totalEleveurs.value.toLocaleString('fr-FR') : totalEleveurs.value}
            </p>
            {totalEleveurs.subtitle && (
              <p className="text-sm text-gray-500">{totalEleveurs.subtitle}</p>
            )}
          </div>
        </div>
      );
    }

    // Pour les autres rapports, affichage normal
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = iconMap[stat.icon] || TrendingUp;
          
          return (
            <div key={index} className="group bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 hover:border-emerald-200">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mb-1">
                    {typeof stat.value === 'number' ? stat.value.toLocaleString('fr-FR') : stat.value}
                  </p>
                  {stat.subtitle && (
                    <p className="text-sm text-gray-500">{stat.subtitle}</p>
                  )}
                </div>
                <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.color || 'from-emerald-500 to-emerald-600'} group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="h-7 w-7 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const handleFilterChange = (field, value) => {
    console.log('Changement filtre:', field, '=', value);
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  useEffect(() => {
    if (activeTab && user) {
      const timeoutId = setTimeout(() => {
        console.log('Rechargement données suite changement filtres');
        loadReportData(activeTab);
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [activeTab, filters, loadReportData, user]);

  const renderReportContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600 mx-auto mb-6"></div>
            <p className="text-lg font-medium text-gray-700">Chargement des statistiques...</p>
            <p className="text-sm text-gray-500 mt-1">Veuillez patienter</p>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-16">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 max-w-md mx-auto">
            <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
            <div className="text-red-700 text-xl font-semibold mb-2">Erreur de chargement</div>
            <div className="text-red-600 mb-6">{error}</div>
            <button
              onClick={() => loadReportData(activeTab)}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mx-auto"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Réessayer
            </button>
          </div>
        </div>
      );
    }

    const { stats, chartData, chartType = 'bar', tableData } = reportData;

    return (
      <div className="space-y-8">
        {/* Cartes de statistiques - modifiées selon le type de rapport */}
        {stats && renderSimpleStats(stats)}

        {/* Graphique principal */}
        {chartData && (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                <BarChart3 className="h-6 w-6 text-emerald-600" />
                Analyse Graphique
                {activeTab === 'eleveurs' && (
                  <span className="text-sm font-normal text-gray-500">
                    - Répartition par {filters.groupBy === 'province' ? 'Province' : 'Commune'}
                  </span>
                )}
                {/* MODIFIÉ: Affichage correct pour subventions et aides-attribuees */}
                {(activeTab === 'subventions' || activeTab === 'aides-attribuees') && (
                  <span className="text-sm font-normal text-gray-500">
                    - Analyse par {
                      filters.analysisType === 'source' ? 'Source' : 
                      filters.analysisType === 'annee' ? 'Année' : 
                      filters.analysisType === 'type' ? 'Type' :
                      filters.analysisType === 'zone' ? 'Zone' : 'Source'
                    }
                  </span>
                )}
              </h3>
              <div className="flex gap-3">
                <button
                  onClick={() => exportCurrentReport('pdf')}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="h-4 w-4" />
                  PDF
                </button>
                <button
                  onClick={() => exportCurrentReport('excel')}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="h-4 w-4" />
                  Excel
                </button>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              {renderChart(chartData, chartType)}
            </div>
          </div>
        )}

        {/* Tableau de données */}
        {tableData && (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Données Détaillées</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b-2 border-gray-100">
                    {tableData.headers?.map((header, index) => (
                      <th key={index} className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {tableData.rows?.map((row, rowIndex) => (
                    <tr key={rowIndex} className="hover:bg-gray-50 transition-colors">
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex} className="px-6 py-4 text-sm text-gray-900 font-medium">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Message si pas de données */}
        {!stats && !chartData && !tableData && !loading && !error && (
          <div className="text-center py-20">
            <div className="bg-gray-50 rounded-2xl p-12 max-w-md mx-auto">
              <BarChart3 className="h-20 w-20 text-gray-300 mx-auto mb-6" />
              <div className="text-gray-500 text-xl font-semibold mb-2">Aucune donnée disponible</div>
              <div className="text-gray-400 text-sm">
                Les données apparaîtront automatiquement une fois disponibles
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Panel de filtres avancés - conditionnel selon le rapport
  const renderFiltersPanel = () => {
    if (!showFilters) return null;

    // Pas de filtres pour certains rapports
    if (activeTab === 'cheptel' || activeTab === 'cooperatives' || activeTab === 'overview') {
      return null;
    }

    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Filter className="h-5 w-5 text-emerald-600" />
            Filtres Avancés
          </h3>
          <button
            onClick={() => setShowFilters(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ×
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {activeTab === 'eleveurs' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Groupement</label>
              <select
                value={filters.groupBy}
                onChange={(e) => handleFilterChange('groupBy', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="province">Par Province</option>
                <option value="commune">Par Commune</option>
              </select>
            </div>
          )}

          {/* MODIFIÉ: Options d'analyse pour subventions et aides-attribuees */}
          {(activeTab === 'subventions' || activeTab === 'aides-attribuees') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type d'analyse</label>
              <select
                value={filters.analysisType}
                onChange={(e) => handleFilterChange('analysisType', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="source">Par Source</option>
                <option value="annee">Par Année</option>
                <option value="type">Par Type</option>
              </select>
            </div>
          )}

          {(activeTab === 'aides-par-beneficiaire') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type de bénéficiaire</label>
              <select
                value={filters.beneficiaireType}
                onChange={(e) => handleFilterChange('beneficiaireType', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="">Tous</option>
                <option value="eleveur">Éleveurs</option>
                <option value="cooperative">Coopératives</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date de début</label>
            <input
              type="date"
              value={filters.dateDebut}
              onChange={(e) => handleFilterChange('dateDebut', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date de fin</label>
            <input
              type="date"
              value={filters.dateFin}
              onChange={(e) => handleFilterChange('dateFin', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        </div>
        
        <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-200">
          <button
            onClick={() => setFilters({ 
              dateDebut: '', 
              dateFin: '', 
              zone: '', 
              type: '',
              groupBy: 'province',
              analysisType: 'source', // MODIFIÉ: source par défaut
              beneficiaireType: ''
            })}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Réinitialiser
          </button>
          <button
            onClick={() => loadReportData(activeTab)}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Appliquer
          </button>
        </div>
      </div>
    );
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600 mx-auto mb-6"></div>
          <p className="text-lg font-medium text-gray-700">Chargement...</p>
        </div>
      </div>
    );
  }

  if (availableReports.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-12 max-w-md mx-auto">
          <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-6" />
          <div className="text-red-700 text-xl font-bold mb-2">Accès non autorisé</div>
          <div className="text-red-600">
            Rôle utilisateur "{user?.role}" non reconnu ou sans permissions.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête optimisé */}
      <div className="bg-gradient-to-r from-emerald-50 via-white to-teal-50 rounded-2xl shadow-sm border border-emerald-100 p-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl">
                <FileText className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Rapports et Statistiques
                </h1>
                <p className="text-emerald-600 font-medium text-lg">
                  {user?.role === 'admin' ? 'Administration complète' : 
                   user?.role === 'agent_cooperative' ? 'Gestion coopératives et aides' :
                   'Consultation éleveurs et cheptel'}
                </p>
              </div>
            </div>
            <p className="text-gray-600 max-w-2xl">
              {user?.role === 'admin' ? 'Accès complet aux rapports statistiques et analyses avancées du système de gestion.' : 
               user?.role === 'agent_cooperative' ? 'Génération et consultation des rapports relatifs aux coopératives et aides financières.' :
               'Consultation des statistiques des éleveurs et analyses du cheptel sous votre responsabilité.'}
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            {/* Bouton filtres seulement pour certains rapports */}
            {(activeTab === 'eleveurs' || activeTab === 'subventions' || activeTab === 'aides-attribuees' || activeTab === 'aides-par-beneficiaire') && (
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-6 py-3 border-2 rounded-xl transition-all duration-200 font-semibold ${
                  showFilters 
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700' 
                    : 'border-gray-300 bg-white text-gray-700 hover:border-emerald-400 hover:bg-emerald-50'
                }`}
              >
                <Filter className="h-5 w-5" />
                {showFilters ? 'Masquer filtres' : 'Filtres avancés'}
              </button>
            )}
            
            <button
              onClick={() => loadReportData(activeTab)}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-xl hover:border-emerald-400 hover:bg-emerald-50 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
              Actualiser
            </button>
          </div>
        </div>
      </div>

      {/* Panel de filtres avancés */}
      {renderFiltersPanel()}

      {/* Onglets des rapports avec design amélioré */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-200 bg-gray-50">
          <nav className="flex gap-1 p-2 overflow-x-auto">
            {availableReports.map((report) => {
              const Icon = report.icon;
              return (
                <button
                  key={report.id}
                  onClick={() => setActiveTab(report.id)}
                  disabled={loading}
                  className={`flex items-center gap-3 px-6 py-4 rounded-xl font-semibold transition-all duration-300 whitespace-nowrap disabled:cursor-not-allowed min-w-max ${
                    activeTab === report.id
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg transform scale-105'
                      : 'text-gray-600 hover:bg-white hover:text-emerald-700 hover:shadow-md hover:scale-102'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{report.title}</span>
                  {activeTab === report.id && (
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
        
        <div className="p-8">
          {/* En-tête du rapport actuel */}
          <div className="mb-8 p-6 bg-gradient-to-r from-gray-50 to-emerald-50 rounded-2xl border border-gray-100">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl">
                  {React.createElement(availableReports.find(r => r.id === activeTab)?.icon || BarChart3, {
                    className: "h-6 w-6 text-white"
                  })}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">
                    {availableReports.find(r => r.id === activeTab)?.title}
                  </h2>
                  <p className="text-gray-600 text-lg">
                    {availableReports.find(r => r.id === activeTab)?.description}
                  </p>
                </div>
              </div>
              
              {/* Indicateur de statut */}
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${loading ? 'bg-yellow-400 animate-pulse' : error ? 'bg-red-400' : 'bg-green-400'}`}></div>
                <span className="text-sm font-medium text-gray-600">
                  {loading ? 'Chargement...' : error ? 'Erreur' : 'Données à jour'}
                </span>
              </div>
            </div>
          </div>
          
          {/* Contenu du rapport */}
          {renderReportContent()}
        </div>
      </div>

      {/* Modal de génération de rapport avec overlay amélioré */}
      {showRapportForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <RapportForm
              user={user}
              onSubmit={handleGenerateReport}
              onClose={() => setShowRapportForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default RapportsSection;