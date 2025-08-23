import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, utils } from '../services/api';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import OverviewSection from '../components/dashboard/sections/OverviewSection';
import EleveursSection from '../components/dashboard/sections/EleveursSection';
import CheptelSection from '../components/dashboard/sections/CheptelSection';
import CooperativesSection from '../components/dashboard/sections/CooperativesSection';
import SubventionsSection from '../components/dashboard/sections/SubventionsSection';
import RapportsSection from '../components/dashboard/sections/RapportsSection';
import UsersSection from '../components/dashboard/sections/UsersSection';
import { eleveurService, animalService, cooperativeService, subventionService, userService } from '../services/api';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState('overview');
  const [data, setData] = useState({
    eleveurs: [],
    animaux: [],
    cooperatives: [],
    subventions: [],
    utilisateurs: []
  });

  const fetchData = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      
      // Définir quelles données chaque rôle peut accéder selon la documentation
      const rolePermissions = {
        // 1. Administrateur - Accès complet
        admin: {
          eleveurs: true,
          animaux: true,
          cooperatives: true,
          subventions: true,
          utilisateurs: true
        },
        Administrateur: {
          eleveurs: true,
          animaux: true,
          cooperatives: true,
          subventions: true,
          utilisateurs: true
        },
        
        // 2. Agent Élevage - Suivi individuel des éleveurs et cheptel
        'agent_elevage': {
          eleveurs: true,  // Gérer les éleveurs : ajouter, modifier, supprimer, consulter
          animaux: true,   // Gérer le cheptel : ajouter, modifier, supprimer des animaux
          cooperatives: false, // Accès refusé aux coopératives (sauf consultation si besoin)
          subventions: false,  // Accès refusé à la gestion des subventions
          utilisateurs: false  // Accès refusé à la gestion des utilisateurs
        },
        
        // 3. Agent Coopératives - Suivi des organisations collectives
        'agent_cooperative': {
          eleveurs: false, // Accès refusé à la suppression/modification des éleveurs (sauf consultation)
          animaux: false,  // Accès refusé à la gestion du cheptel
          cooperatives: true, // Gérer les coopératives : ajouter, modifier, supprimer
          subventions: true,  // Gérer les subventions : attribuer aide à coopérative ou éleveur
          utilisateurs: false // Accès refusé à la gestion des utilisateurs
        }
      };

      const permissions = rolePermissions[user.role] || {
        eleveurs: false,
        animaux: false,
        cooperatives: false,
        subventions: false,
        utilisateurs: false
      };

      // Initialiser les données
      const newData = {
        eleveurs: [],
        animaux: [],
        cooperatives: [],
        subventions: [],
        utilisateurs: []
      };

      // Charger les données une par une avec gestion d'erreur individuelle
      if (permissions.eleveurs) {
        try {
          const result = await eleveurService.getAll();
          newData.eleveurs = Array.isArray(result?.data) ? result.data : [];
        } catch (error) {
          console.warn('Erreur chargement éleveurs:', error);
          newData.eleveurs = [];
        }
      }
      
      if (permissions.animaux) {
        try {
          const result = await animalService.getAll();
          newData.animaux = Array.isArray(result?.data) ? result.data : [];
        } catch (error) {
          console.warn('Erreur chargement animaux:', error);
          newData.animaux = [];
        }
      }
      
      if (permissions.cooperatives) {
        try {
          const result = await cooperativeService.getAll();
          newData.cooperatives = Array.isArray(result?.data) ? result.data : [];
        } catch (error) {
          console.warn('Erreur chargement coopératives:', error);
          newData.cooperatives = [];
        }
      }
      
      if (permissions.subventions) {
        try {
          const result = await subventionService.getAll();
          newData.subventions = Array.isArray(result?.data) ? result.data : [];
        } catch (error) {
          console.warn('Erreur chargement subventions:', error);
          newData.subventions = [];
        }
      }
      
      if (permissions.utilisateurs) {
        try {
          const result = await userService.getAll();
          newData.utilisateurs = Array.isArray(result?.data) ? result.data : [];
        } catch (error) {
          console.warn('Erreur chargement utilisateurs:', error);
          newData.utilisateurs = [];
        }
      }

      setData(newData);

    } catch (error) {
      console.error('Erreur chargement données:', utils.handleApiError(error));
      setError('Erreur lors du chargement des données');
      setData({
        eleveurs: [],
        animaux: [],
        cooperatives: [],
        subventions: [],
        utilisateurs: []
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        if (!token) {
          navigate('/login', { replace: true });
          return;
        }

        const response = await authService.getCurrentUser();
        if (response.success) {
          setUser(response.data.user);
        } else {
          setError('Erreur lors du chargement des données utilisateur');
        }
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem('auth_token');
          navigate('/login', { replace: true });
        } else {
          setError('Erreur lors du chargement des données utilisateur');
        }
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [navigate]);

  // Charger les données après que l'utilisateur soit défini
  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, fetchData]);

  // Recharger les données quand on change de section (sauf overview)
  useEffect(() => {
    if (user && activeSection !== 'overview') {
      fetchData();
    }
  }, [activeSection, fetchData, user]);

  const handleLogout = async () => {
    try {
      await authService.logout();
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    } catch (err) {
      localStorage.removeItem('auth_token');
      navigate('/login', { replace: true });
    }
  };

  // Fonction pour vérifier si l'utilisateur peut accéder à une section
  const canAccessSection = (sectionName) => {
    if (!user) return false;
    
    // Permissions d'accès aux sections selon la documentation
    const sectionPermissions = {
      overview: ['admin', 'Administrateur', 'agent_elevage', 'agent_cooperative'],

      // Éleveurs - Administrateur et Agent Élevage seulement
      eleveurs: ['admin', 'Administrateur', 'agent_elevage'],
      
      // Cheptel - Administrateur et Agent Élevage seulement  
      cheptel: ['admin', 'Administrateur', 'agent_elevage'],
      
      // Coopératives - Administrateur et Agent Coopératives seulement
      cooperatives: ['admin', 'Administrateur', 'agent_cooperative'],

      // Subventions - Administrateur et Agent Coopératives seulement
      subventions: ['admin', 'Administrateur', 'agent_cooperative'],

      // Rapports - Tous peuvent consulter
      rapports: ['admin', 'Administrateur', 'agent_elevage', 'agent_cooperative'],

      // Utilisateurs - Administrateur seulement
      users: ['admin', 'Administrateur']
    };

    return sectionPermissions[sectionName]?.includes(user.role) || false;
  };

  const renderSection = () => {
    if (loading) return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <span className="ml-3 text-gray-600 font-medium">Chargement en cours...</span>
      </div>
    );
    
    if (error) return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <div className="text-red-600 text-lg font-semibold mb-2">Erreur de chargement</div>
        <div className="text-red-700">{error}</div>
      </div>
    );

    // Vérifier si l'utilisateur peut accéder à cette section
    if (!canAccessSection(activeSection)) {
      return (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 text-center">
          <div className="text-yellow-600 text-lg font-semibold mb-2">Accès refusé</div>
          <div className="text-yellow-700">Vous n'avez pas les permissions pour accéder à cette section</div>
        </div>
      );
    }

    const safeData = {
      eleveurs: Array.isArray(data.eleveurs) ? data.eleveurs : [],
      animaux: Array.isArray(data.animaux) ? data.animaux : [],
      cooperatives: Array.isArray(data.cooperatives) ? data.cooperatives : [],
      subventions: Array.isArray(data.subventions) ? data.subventions : [],
      utilisateurs: Array.isArray(data.utilisateurs) ? data.utilisateurs : []
    };

    switch (activeSection) {
      case 'overview': 
        return <OverviewSection data={safeData} user={user} />;
      case 'eleveurs': 
        return <EleveursSection data={safeData} user={user} fetchData={fetchData} />;
      case 'cheptel': 
        return <CheptelSection data={safeData} user={user} fetchData={fetchData} />;
      case 'cooperatives': 
        return <CooperativesSection data={safeData} user={user} fetchData={fetchData} />;
      case 'subventions': 
        return <SubventionsSection data={safeData} user={user} fetchData={fetchData} />;
      case 'rapports': 
        return <RapportsSection user={user} />;
      case 'users': 
        return <UsersSection data={safeData} user={user} fetchData={fetchData} />;
      default: 
        return (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 text-center">
            <div className="text-gray-600 text-lg">Section non trouvée</div>
          </div>
        );
    }
  };

  return (
    <DashboardLayout
      user={user}
      activeSection={activeSection}
      setActiveSection={setActiveSection}
      handleLogout={handleLogout}
      canAccessSection={canAccessSection} // Passer cette fonction au layout
    >
      {renderSection()}
    </DashboardLayout>
  );
};

export default DashboardPage;