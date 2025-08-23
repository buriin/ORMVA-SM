import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest', // Important pour Laravel
  },
  withCredentials: false, // Pas besoin de cookies pour API Sanctum
});

// Interceptor pour ajouter automatiquement le token aux requêtes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log pour debug
    console.log('Requête API:', {
      method: config.method,
      url: config.url,
      headers: config.headers,
      data: config.data
    });
    
    return config;
  },
  (error) => {
    console.error('Erreur requête API:', error);
    return Promise.reject(error);
  }
);

// Interceptor pour gérer les réponses et les erreurs
api.interceptors.response.use(
  (response) => {
    console.log('Réponse API réussie:', {
      status: response.status,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('Erreur réponse API:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });

    // Si le token est expiré ou invalide, nettoyer le localStorage
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('remember_user');
      localStorage.removeItem('remember_token');
      
      // Rediriger vers la page de connexion si nécessaire
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============================================================================
// SERVICES D'AUTHENTIFICATION
// ============================================================================
export const authService = {
  login: async (credentials) => {
    try {
      console.log('Tentative de connexion:', credentials);
      
      const response = await api.post('/api/auth/login', {
        identifiant: credentials.identifiant,
        mot_de_passe: credentials.mot_de_passe,
        remember_me: credentials.remember_me || false
      });
      
      console.log('Réponse login:', response.data);
      
      if (response.data.success && response.data.token) {
        localStorage.setItem('auth_token', response.data.token);
        console.log('Token stocké:', response.data.token);
        
        if (credentials.remember_me) {
          localStorage.setItem('remember_user', credentials.identifiant);
          if (response.data.user && response.data.user.remember_token) {
            localStorage.setItem('remember_token', response.data.user.remember_token);
          }
        } else {
          localStorage.removeItem('remember_user');
          localStorage.removeItem('remember_token');
        }
      }
      
      return response.data;
    } catch (error) {
      console.error('Erreur login:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      const response = await api.post('/api/auth/logout');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('remember_user');
      localStorage.removeItem('remember_token');
      return response.data;
    } catch (error) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('remember_user');
      localStorage.removeItem('remember_token');
      throw error;
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get('/api/auth/me');
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('remember_user');
        localStorage.removeItem('remember_token');
      }
      throw error;
    }
  },

  verifyToken: async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        return { success: false, message: 'Aucun token trouvé' };
      }
      
      const response = await api.post('/api/auth/verify-token');
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('remember_user');
        localStorage.removeItem('remember_token');
      }
      return { success: false, message: 'Token invalide' };
    }
  },

  loginWithRememberToken: async (identifiant, rememberToken) => {
    try {
      const response = await api.post('/api/auth/login-remember', {
        identifiant: identifiant,
        remember_token: rememberToken
      });
      
      if (response.data.success && response.data.token) {
        localStorage.setItem('auth_token', response.data.token);
      }
      
      return response.data;
    } catch (error) {
      localStorage.removeItem('remember_user');
      localStorage.removeItem('remember_token');
      throw error;
    }
  },

  checkRememberMe: () => {
    const rememberedUser = localStorage.getItem('remember_user');
    const rememberToken = localStorage.getItem('remember_token');
    
    return {
      hasRememberData: !!(rememberedUser && rememberToken),
      user: rememberedUser,
      token: rememberToken
    };
  },

  changePassword: async (passwords) => {
    try {
      const response = await api.post('/api/auth/change-password', passwords);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

// ============================================================================
// SERVICES DASHBOARD
// ============================================================================
export const dashboardService = {
  getStats: async () => {
    try {
      const response = await api.get('/api/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getOverview: async () => {
    try {
      const response = await api.get('/api/dashboard/overview');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getGlobalStats: async () => {
    try {
      const response = await api.get('/api/stats/global');
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};


// ============================================================================
// SERVICES CRUD POUR TOUTES LES ENTITÉS
// ============================================================================

// Service Utilisateurs
export const userService = {
  getAll: async () => {
    try {
      const response = await api.get('/api/users');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  create: async (userData) => {
    try {
      // Mapper les données du formulaire vers les noms attendus par Laravel
      const mappedData = {
        nom_utilisateur: userData.nom_utilisateur,
        agent_nom: userData.agent_nom,
        role: userData.role,
        email: userData.email || null,
        telephone: userData.telephone || null,
        mot_de_passe: userData.password || userData.mot_de_passe,
        // Pas besoin d'envoyer password_confirmation au backend Laravel
        // car la validation est faite côté frontend
      };

      console.log('Données envoyées au backend:', mappedData);
      
      const response = await api.post('/api/users', mappedData);
      return response.data;
    } catch (error) {
      console.error('Erreur création utilisateur:', error);
      throw error;
    }
  },

  update: async (id, userData) => {
    try {
      // Mapper les données pour la mise à jour
      const mappedData = {
        nom_utilisateur: userData.nom_utilisateur,
        agent_nom: userData.agent_nom,
        role: userData.role,
        email: userData.email || null,
        telephone: userData.telephone || null,
      };

      // Ajouter le mot de passe seulement s'il est fourni
      if (userData.password && userData.password.trim() !== '') {
        mappedData.mot_de_passe = userData.password;
      }

      console.log('Données de mise à jour envoyées:', mappedData);
      
      const response = await api.put(`/api/users/${id}`, mappedData);
      return response.data;
    } catch (error) {
      console.error('Erreur modification utilisateur:', error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/api/users/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};

// Service Éleveurs
export const eleveurService = {
  getAll: async () => {
    try {
      const response = await api.get('/api/eleveurs');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  create: async (eleveurData) => {
    try {
      const response = await api.post('/api/eleveurs', eleveurData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  update: async (id, eleveurData) => {
    try {
      const response = await api.put(`/api/eleveurs/${id}`, eleveurData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/api/eleveurs/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};


// Service Éleveurs pour Agent Coopérative (accès lecture seule)
export const eleveurCoopService = {
  // Récupérer les éleveurs accessibles à l'agent coopérative
  getEleveursForCoop: async () => {
    try {
      // Utiliser une route spécifique pour l'agent coopérative
      const response = await api.get('/api/agent-coop/eleveurs');
      return response.data;
    } catch (error) {
      console.error('Erreur récupération éleveurs pour agent coop:', error);
      throw error;
    }
  },

  // Alternative : récupérer via les coopératives si nécessaire
  getEleveursFromCooperatives: async () => {
    try {
      const response = await api.get('/api/cooperatives/eleveurs');
      return response.data;
    } catch (error) {
      console.error('Erreur récupération éleveurs via coopératives:', error);
      throw error;
    }
  },

  // Récupérer un éleveur spécifique (lecture seule)
  getEleveur: async (id) => {
    try {
      const response = await api.get(`/api/agent-coop/eleveurs/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur récupération éleveur:', error);
      throw error;
    }
  },

  // Rechercher des éleveurs avec filtres
  searchEleveurs: async (searchParams = {}) => {
    try {
      const params = new URLSearchParams();
      
      if (searchParams.search) {
        params.append('search', searchParams.search);
      }
      if (searchParams.commune) {
        params.append('commune', searchParams.commune);
      }
      if (searchParams.cooperative_id) {
        params.append('cooperative_id', searchParams.cooperative_id);
      }
      
      const queryString = params.toString();
      const url = `/api/agent-coop/eleveurs${queryString ? `?${queryString}` : ''}`;
      
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Erreur recherche éleveurs:', error);
      throw error;
    }
  }
};


// Service Animaux
export const animalService = {
  getAll: async () => {
    try {
      const response = await api.get('/api/animaux');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  create: async (animalData) => {
    try {
      const response = await api.post('/api/animaux', animalData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  update: async (id, animalData) => {
    try {
      const response = await api.put(`/api/animaux/${id}`, animalData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/api/animaux/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }
};


// Service Coopératives avec validation et logging améliorés
export const cooperativeService = {
  getAll: async () => {
    try {
      const response = await api.get('/api/cooperatives');
      return response.data;
    } catch (error) {
      console.error('Erreur getAll cooperatives:', error);
      throw error;
    }
  },

  create: async (cooperativeData) => {
    try {
      console.log('🚀 Création coopérative - données reçues:', cooperativeData);
      
      // Validation côté client
      if (!cooperativeData.nom?.trim()) {
        throw new Error('Le nom de la coopérative est requis');
      }
      if (!cooperativeData.responsable?.trim()) {
        throw new Error('Le responsable est requis');
      }
      if (!cooperativeData.telephone?.trim()) {
        throw new Error('Le téléphone est requis');
      }
      if (!cooperativeData.date_creation) {
        throw new Error('La date de création est requise');
      }
      
      // Nettoyer et formater les données
      const cleanedData = {
        nom: cooperativeData.nom.trim(),
        responsable: cooperativeData.responsable.trim(),
        telephone: cooperativeData.telephone.trim(),
        adresse: cooperativeData.adresse?.trim() || '', // Chaîne vide au lieu de null
        commune: cooperativeData.commune?.trim() || '', // Chaîne vide au lieu de null
        province: cooperativeData.province?.trim() || '', // Chaîne vide au lieu de null
        date_creation: cooperativeData.date_creation
      };
      
      console.log('📤 Création coopérative - données nettoyées:', cleanedData);
      
      const response = await api.post('/api/cooperatives', cleanedData);
      
      console.log('✅ Création coopérative réussie:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur création coopérative:', error);
      
      // Ajouter plus de contexte à l'erreur
      if (error.response?.status === 500) {
        console.error('Erreur serveur 500 - Vérifiez les logs Laravel');
        console.error('Réponse complète:', error.response.data);
      }
      
      throw error;
    }
  },

  update: async (id, cooperativeData) => {
    try {
      console.log('🔄 Mise à jour coopérative ID:', id, 'données:', cooperativeData);
      
      // Validation côté client
      if (!id) {
        throw new Error('ID de la coopérative manquant');
      }
      if (!cooperativeData.nom?.trim()) {
        throw new Error('Le nom de la coopérative est requis');
      }
      if (!cooperativeData.responsable?.trim()) {
        throw new Error('Le responsable est requis');
      }
      if (!cooperativeData.telephone?.trim()) {
        throw new Error('Le téléphone est requis');
      }
      if (!cooperativeData.date_creation) {
        throw new Error('La date de création est requise');
      }
      
      // Nettoyer et formater les données
      const cleanedData = {
        nom: cooperativeData.nom.trim(),
        responsable: cooperativeData.responsable.trim(),
        telephone: cooperativeData.telephone.trim(),
        adresse: cooperativeData.adresse?.trim() || '', // Chaîne vide au lieu de null
        commune: cooperativeData.commune?.trim() || '', // Chaîne vide au lieu de null
        province: cooperativeData.province?.trim() || '', // Chaîne vide au lieu de null
        date_creation: cooperativeData.date_creation
      };
      
      console.log('📤 Mise à jour coopérative - données nettoyées:', cleanedData);
      
      const response = await api.put(`/api/cooperatives/${id}`, cleanedData);
      
      console.log('✅ Mise à jour coopérative réussie:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur mise à jour coopérative:', error);
      
      // Ajouter plus de contexte à l'erreur
      if (error.response?.status === 500) {
        console.error('Erreur serveur 500 - Vérifiez les logs Laravel');
        console.error('Réponse complète:', error.response.data);
      }
      
      throw error;
    }
  },

  delete: async (id) => {
    try {
      console.log('🗑️ Suppression coopérative ID:', id);
      
      if (!id) {
        throw new Error('ID de la coopérative manquant');
      }
      
      const response = await api.delete(`/api/cooperatives/${id}`);
      
      console.log('✅ Suppression coopérative réussie:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur suppression coopérative:', error);
      throw error;
    }
  }
};

// Service Subventions

export const subventionService = {
  getAll: async () => {
    try {
      const response = await api.get('/api/subventions');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  create: async (subventionData) => {
    try {
      const response = await api.post('/api/subventions', subventionData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  update: async (id, subventionData) => {
    try {
      const response = await api.put(`/api/subventions/${id}`, subventionData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/api/subventions/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Nouveau : Récupérer les éleveurs bénéficiaires (utilise l'endpoint spécifique du controller)
  getBeneficiairesEleveurs: async (searchParams = {}) => {
    try {
      const params = new URLSearchParams();
      
      if (searchParams.search) {
        params.append('search', searchParams.search);
      }
      if (searchParams.limit) {
        params.append('limit', searchParams.limit);
      }
      
      const queryString = params.toString();
      const url = `/api/subventions/beneficiaires/eleveurs${queryString ? `?${queryString}` : ''}`;
      
      console.log('Récupération éleveurs bénéficiaires:', url);
      
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Erreur récupération éleveurs bénéficiaires:', error);
      throw error;
    }
  },

  // Nouveau : Récupérer les coopératives bénéficiaires
  getBeneficiairesCooperatives: async (searchParams = {}) => {
    try {
      const params = new URLSearchParams();
      
      if (searchParams.search) {
        params.append('search', searchParams.search);
      }
      if (searchParams.limit) {
        params.append('limit', searchParams.limit);
      }
      
      const queryString = params.toString();
      const url = `/api/subventions/beneficiaires/cooperatives${queryString ? `?${queryString}` : ''}`;
      
      console.log('Récupération coopératives bénéficiaires:', url);
      
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Erreur récupération coopératives bénéficiaires:', error);
      throw error;
    }
  },

  // Nouveau : Récupérer les types d'aide disponibles
  getTypesAide: async () => {
    try {
      const response = await api.get('/api/subventions/types-aide');
      return response.data;
    } catch (error) {
      console.error('Erreur récupération types aide:', error);
      throw error;
    }
  },

  // Nouveau : Récupérer les sources de financement
  getSourcesFinancement: async () => {
    try {
      const response = await api.get('/api/subventions/sources-financement');
      return response.data;
    } catch (error) {
      console.error('Erreur récupération sources financement:', error);
      throw error;
    }
  },

  // Nouveau : Récupérer les statistiques
  getStatistics: async () => {
    try {
      const response = await api.get('/api/subventions/statistics');
      return response.data;
    } catch (error) {
      console.error('Erreur récupération statistiques subventions:', error);
      throw error;
    }
  },

  // Nouveau : Générer des rapports
  getReports: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      
      Object.keys(filters).forEach(key => {
        if (filters[key] && filters[key] !== '' && filters[key] !== null) {
          params.append(key, filters[key]);
        }
      });
      
      const queryString = params.toString();
      const url = `/api/subventions/reports${queryString ? `?${queryString}` : ''}`;
      
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      console.error('Erreur génération rapports:', error);
      throw error;
    }
  },

  // Nouveau : Méthode unifiée pour récupérer les bénéficiaires selon le type
  getBeneficiaires: async (type, searchParams = {}) => {
    try {
      if (type === 'eleveur') {
        return await subventionService.getBeneficiairesEleveurs(searchParams);
      } else if (type === 'cooperative') {
        return await subventionService.getBeneficiairesCooperatives(searchParams);
      } else {
        throw new Error('Type de bénéficiaire invalide. Utilisez "eleveur" ou "cooperative"');
      }
    } catch (error) {
      console.error('Erreur récupération bénéficiaires:', error);
      throw error;
    }
  },

  // Nouveau : Créer une subvention avec validation du bénéficiaire
  createWithValidation: async (subventionData) => {
    try {
      // Vérifier que le bénéficiaire existe avant de créer
      if (subventionData.beneficiaire_type && subventionData.beneficiaire_id) {
        const beneficiaires = await subventionService.getBeneficiaires(
          subventionData.beneficiaire_type,
          { limit: 1000 } // Récupérer plus pour la validation
        );
        
        const beneficiaireExists = beneficiaires.data?.some(
          b => b.id === subventionData.beneficiaire_id
        );
        
        if (!beneficiaireExists) {
          throw new Error(`${subventionData.beneficiaire_type === 'eleveur' ? 'Éleveur' : 'Coopérative'} non trouvé ou non accessible`);
        }
      }

      // Mapper les données pour correspondre à ce que le controller attend
      const mappedData = {
        beneficiaire_type: subventionData.beneficiaire_type,
        beneficiaire_id: parseInt(subventionData.beneficiaire_id),
        type_aide: subventionData.type_aide,
        montant: parseFloat(subventionData.montant),
        date_attribution: subventionData.date_attribution,
        source: subventionData.source || null,
        description: subventionData.description || null,
      };

      console.log('Données subvention à envoyer:', mappedData);

      const response = await api.post('/api/subventions', mappedData);
      return response.data;
    } catch (error) {
      console.error('Erreur création subvention avec validation:', error);
      throw error;
    }
  }
};

// Service pour les données de référence des subventions
export const subventionReferenceService = {
  // Cache pour éviter les requêtes répétées
  _cache: new Map(),
  _cacheExpiry: 5 * 60 * 1000, // 5 minutes

  // Méthode générique avec cache
  _getCachedData: async (key, fetchFunction) => {
    const now = Date.now();
    const cached = subventionReferenceService._cache.get(key);
    
    if (cached && (now - cached.timestamp) < subventionReferenceService._cacheExpiry) {
      console.log(`Cache hit pour ${key}`);
      return cached.data;
    }
    
    try {
      const data = await fetchFunction();
      subventionReferenceService._cache.set(key, {
        data: data,
        timestamp: now
      });
      return data;
    } catch (error) {
      console.error(`Erreur récupération ${key}:`, error);
      throw error;
    }
  },

  // Récupérer les types d'aide avec cache
  getTypesAide: async () => {
    return await subventionReferenceService._getCachedData(
      'types_aide',
      () => subventionService.getTypesAide()
    );
  },

  // Récupérer les sources avec cache
  getSourcesFinancement: async () => {
    return await subventionReferenceService._getCachedData(
      'sources_financement',
      () => subventionService.getSourcesFinancement()
    );
  },

  // Nettoyer le cache
  clearCache: () => {
    subventionReferenceService._cache.clear();
    console.log('Cache références subventions nettoyé');
  }
};

// Exporter aussi l'ancien nom pour compatibilité
export const subventionServiceEnhanced = subventionService;


// Service Membres de Coopérative

export const cooperativeMembresService = {
  /**
   * Obtenir les membres d'une coopérative
   */
  async getMembres(cooperativeId, params = {}) {
    try {
      const response = await api.get(`/api/cooperatives/${cooperativeId}/membres`, {
        params: {
          per_page: params.perPage || 15,
          search: params.search || '',
          page: params.page || 1
        }
      });
      return {
        success: true,
        data: response.data.data || [],
        pagination: response.data.pagination || {},
        message: response.data.message
      };
    } catch (error) {
      console.error('Erreur getMembres:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de la récupération des membres',
        error: error.response?.data?.error
      };
    }
  },

  /**
   * Obtenir les éleveurs disponibles (non membres)
   */
  async getEleveursDisponibles(cooperativeId, params = {}) {
    try {
      const response = await api.get(`/api/cooperatives/${cooperativeId}/eleveurs-disponibles`, {
        params: {
          search: params.search || '',
          limit: params.limit || 20
        }
      });
      return {
        success: true,
        data: response.data.data || [],
        message: response.data.message
      };
    } catch (error) {
      console.error('Erreur getEleveursDisponibles:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de la récupération des éleveurs disponibles',
        error: error.response?.data?.error
      };
    }
  },

  /**
   * Ajouter un éleveur à la coopérative
   */
  async ajouterMembre(cooperativeId, membreData) {
    try {
      const response = await api.post(`/api/cooperatives/${cooperativeId}/membres`, {
        eleveur_id: membreData.eleveur_id,
        date_adhesion: membreData.date_adhesion || null
      });
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Erreur ajouterMembre:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de l\'ajout du membre',
        errors: error.response?.data?.errors,
        error: error.response?.data?.error
      };
    }
  },

  /**
   * Retirer un éleveur de la coopérative
   */
  async retirerMembre(cooperativeId, eleveurId) {
    try {
      const response = await api.delete(`/api/cooperatives/${cooperativeId}/membres/${eleveurId}`);
      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      console.error('Erreur retirerMembre:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de la suppression du membre',
        error: error.response?.data?.error
      };
    }
  },

  /**
   * Obtenir les statistiques des membres d'une coopérative
   */
  async getStatistiques(cooperativeId) {
    try {
      const response = await api.get(`/api/cooperatives/${cooperativeId}/membres/statistiques`);
      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Erreur getStatistiques:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de la récupération des statistiques',
        error: error.response?.data?.error
      };
    }
  }
};
// ============================================================================
// SERVICE STATISTIQUES - Version Corrigée avec Toutes les Méthodes
// ============================================================================

export const statistiqueService = {
  baseURL: '/api/statistiques',

  // Cache et requêtes en cours
  _cache: new Map(),
  _pendingRequests: new Map(),

  // ===============================
  // MÉTHODES MANQUANTES AJOUTÉES
  // ===============================

  /**
   * Aides attribuées (pour agent_cooperative)
   * Correspond à la route: /api/statistiques/aides-attribuees
   */
  getAidesAttribuees: async (filters = {}) => {
    return await statistiqueService.getStatistiques('aides-attribuees', filters);
  },

  /**
   * Aides par bénéficiaire (pour agent_cooperative)
   * Correspond à la route: /api/statistiques/aides-par-beneficiaire
   */
  getAidesParBeneficiaire: async (filters = {}) => {
    return await statistiqueService.getStatistiques('aides-par-beneficiaire', filters);
  },

  /**
   * Aides par zone (pour agent_cooperative)
   * Correspond à la route: /api/statistiques/aides-par-zone
   */
  getAidesParZone: async (filters = {}) => {
    return await statistiqueService.getStatistiques('aides-par-zone', filters);
  },

  // ===============================
  // MÉTHODES DE RÉCUPÉRATION DE DONNÉES
  // ===============================

  /**
   * Récupérer les provinces disponibles
   */
  getProvinces: async (type = '') => {
    try {
      const queryParams = type ? `?type=${encodeURIComponent(type)}` : '';
      const url = `${statistiqueService.baseURL}/provinces${queryParams}`;
      
      const response = await api.get(url);
      
      if (response.data.success) {
        return response.data.data || [];
      }
      
      return [];
    } catch (error) {
      console.error('Erreur récupération provinces:', error);
      return [];
    }
  },

  /**
   * Récupérer les communes disponibles
   */
  getCommunes: async (type = '', province = '') => {
    try {
      const queryParams = new URLSearchParams();
      if (type) queryParams.append('type', type);
      if (province) queryParams.append('province', province);
      
      const url = `${statistiqueService.baseURL}/communes?${queryParams.toString()}`;
      
      const response = await api.get(url);
      
      if (response.data.success) {
        return response.data.data || [];
      }
      
      return [];
    } catch (error) {
      console.error('Erreur récupération communes:', error);
      return [];
    }
  },

  /**
   * Récupérer les sources de financement
   */
  getSources: async () => {
    try {
      const response = await api.get(`${statistiqueService.baseURL}/sources`);
      
      if (response.data.success) {
        return response.data.data || [];
      }
      
      return [];
    } catch (error) {
      console.error('Erreur récupération sources:', error);
      return [];
    }
  },

  /**
   * Récupérer les types d'aide
   */
  getTypes: async () => {
    try {
      const response = await api.get(`${statistiqueService.baseURL}/types`);
      
      if (response.data.success) {
        return response.data.data || [];
      }
      
      return [];
    } catch (error) {
      console.error('Erreur récupération types:', error);
      return [];
    }
  },

  /**
   * Récupérer les années disponibles
   */
  getAnnees: async () => {
    try {
      const response = await api.get(`${statistiqueService.baseURL}/annees`);
      
      if (response.data.success) {
        return response.data.data || [];
      }
      
      return [];
    } catch (error) {
      console.error('Erreur récupération années:', error);
      return [];
    }
  },

  /**
   * Récupérer les espèces disponibles
   */
  getEspeces: async () => {
    try {
      const response = await api.get(`${statistiqueService.baseURL}/especes`);
      
      if (response.data.success) {
        return response.data.data || [];
      }
      
      return [];
    } catch (error) {
      console.error('Erreur récupération espèces:', error);
      return [];
    }
  },

  // ===============================
  // EXPORT AMÉLIORÉ AVEC DONNÉES DÉTAILLÉES
  // ===============================

  exportReport: async (reportType, filters = {}, format = 'excel', includeDetails = true) => {
    try {
      console.log('🚀 Démarrage export avec détails:', { 
        reportType, 
        filters, 
        format, 
        includeDetails 
      });

      // Validation des paramètres
      if (!reportType) {
        throw new Error('Type de rapport requis');
      }

      if (!['pdf', 'excel'].includes(format)) {
        throw new Error('Format non supporté. Utilisez "pdf" ou "excel"');
      }

      // Pour overview, pas de détails par défaut
      if (reportType === 'overview') {
        includeDetails = false;
      }

      // Mapping des types de rapports
      const routeMapping = {
        'eleveurs': 'eleveurs',
        'cheptel': 'cheptel',
        'cooperatives': 'cooperatives',
        'subventions': 'subventions',
        'aides-attribuees': 'aides-attribuees',
        'aides-par-beneficiaire': 'aides-par-beneficiaire',
        'aides-par-zone': 'aides-par-zone',
        'overview': 'overview'
      };

      const routeName = routeMapping[reportType] || reportType;

      // Construction des paramètres
      const queryParams = new URLSearchParams();
      
      // Format
      queryParams.append('format', format);
      
      // Inclusion des détails (automatique sauf pour overview)
      queryParams.append('includeDetails', includeDetails ? '1' : '0');
      
      // Filtres nettoyés
      const cleanedFilters = statistiqueService.validateFilters(filters);
      Object.keys(cleanedFilters).forEach(key => {
        const value = cleanedFilters[key];
        if (value !== null && value !== undefined && value !== '') {
          queryParams.append(key, String(value));
        }
      });
      
      const url = `${statistiqueService.baseURL}/export/${routeName}?${queryParams.toString()}`;
      
      console.log('📤 URL export:', url);
      console.log('📝 Paramètres:', Object.fromEntries(queryParams));

      // Notification utilisateur
      statistiqueService._showExportNotification(
        `Génération du rapport ${reportType} ${includeDetails ? 'avec données détaillées' : 'résumé seulement'}...`, 
        'info'
      );

      // Requête d'export
      const response = await api.get(url, {
        responseType: 'blob',
        timeout: 180000, // 3 minutes pour les exports avec détails
        headers: {
          'Accept': format === 'pdf' 
            ? 'application/pdf' 
            : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        },
        onDownloadProgress: (progressEvent) => {
          if (progressEvent.lengthComputable) {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            console.log(`📥 Téléchargement: ${percentCompleted}%`);
            
            // Notification de progression pour les gros fichiers
            if (percentCompleted % 25 === 0) {
              statistiqueService._showExportNotification(
                `Téléchargement: ${percentCompleted}%`, 
                'info'
              );
            }
          }
        }
      });

      console.log('✅ Réponse export reçue');
      console.log('📊 Type de contenu:', response.headers['content-type']);
      console.log('📏 Taille:', response.data.size || 'Inconnue');

      // Vérifications de sécurité
      if (!response.data || response.data.size === 0) {
        throw new Error('Le fichier généré est vide');
      }

      const contentType = response.headers['content-type'] || '';
      if (contentType.includes('text/html')) {
        const text = await new Response(response.data).text();
        console.error('🚨 Réponse HTML inattendue:', text.substring(0, 500));
        throw new Error('Erreur serveur lors de la génération. Vérifiez les logs Laravel.');
      }

      // Génération du nom de fichier avec indication des détails
      const fileName = statistiqueService._generateFileName(reportType, format, includeDetails);
      
      // Téléchargement
      const downloadSuccess = statistiqueService._downloadFile(response.data, fileName, format);
      
      if (downloadSuccess) {
        const detailsMsg = includeDetails ? 'avec données détaillées' : 'résumé';
        statistiqueService._showExportNotification(
          `Rapport ${reportType} (${detailsMsg}) exporté avec succès!`, 
          'success'
        );
        console.log('✅ Export terminé avec succès');
        return { 
          success: true, 
          message: 'Export réussi',
          fileName: fileName,
          includeDetails: includeDetails
        };
      } else {
        throw new Error('Échec du téléchargement du fichier');
      }
      
    } catch (error) {
      console.error('❌ Erreur export complète:', error);
      
      let errorMessage = 'Erreur lors de l\'export du rapport';
      
      if (error.code === 'ECONNABORTED') {
        errorMessage = 'L\'export a pris trop de temps. Les rapports avec détails peuvent être longs à générer.';
      } else if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Erreur réseau. Vérifiez que le serveur Laravel est démarré.';
      } else if (error.response?.status === 403) {
        errorMessage = 'Permissions insuffisantes pour ce type de rapport.';
      } else if (error.response?.status === 404) {
        errorMessage = `Route d'export non trouvée pour "${reportType}".`;
      } else if (error.response?.status === 422) {
        const validationErrors = error.response?.data?.errors;
        if (validationErrors) {
          const firstError = Object.values(validationErrors)[0];
          errorMessage = `Paramètres invalides: ${Array.isArray(firstError) ? firstError[0] : firstError}`;
        } else {
          errorMessage = 'Paramètres de la requête invalides.';
        }
      } else if (error.response?.status === 500) {
        errorMessage = 'Erreur serveur. Trop de données à traiter ? Essayez avec des filtres plus restrictifs.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      statistiqueService._showExportNotification(errorMessage, 'error');
      
      const enhancedError = new Error(errorMessage);
      enhancedError.originalError = error;
      enhancedError.reportType = reportType;
      enhancedError.filters = filters;
      enhancedError.format = format;
      throw enhancedError;
    }
  },

  // ===============================
  // NOUVELLES MÉTHODES D'EXPORT SPÉCIALISÉES
  // ===============================

  // Export résumé seulement (rapide)
  exportSummaryOnly: async (reportType, filters = {}, format = 'pdf') => {
    return await statistiqueService.exportReport(reportType, filters, format, false);
  },

  // Export complet avec détails (peut être long)
  exportWithDetails: async (reportType, filters = {}, format = 'excel') => {
    return await statistiqueService.exportReport(reportType, filters, format, true);
  },

  // Export aides attribuées avec détails
  exportAidesAttribueesDetaillees: async (filters = {}, format = 'excel') => {
    return await statistiqueService.exportWithDetails('aides-attribuees', filters, format);
  },

  // Export aides par bénéficiaire avec détails
  exportAidesParBeneficiaireDetaillees: async (filters = {}, format = 'excel') => {
    return await statistiqueService.exportWithDetails('aides-par-beneficiaire', filters, format);
  },

  // Export aides par zone avec détails
  exportAidesParZoneDetaillees: async (filters = {}, format = 'excel') => {
    return await statistiqueService.exportWithDetails('aides-par-zone', filters, format);
  },

  // Export éleveurs avec détails
  exportEleveursDetailles: async (filters = {}, format = 'excel') => {
    return await statistiqueService.exportWithDetails('eleveurs', filters, format);
  },

  // Export cheptel avec détails
  exportCheptelDetaille: async (filters = {}, format = 'excel') => {
    return await statistiqueService.exportWithDetails('cheptel', filters, format);
  },

  // Export coopératives avec détails
  exportCooperativesDetaillees: async (filters = {}, format = 'excel') => {
    return await statistiqueService.exportWithDetails('cooperatives', filters, format);
  },

  // Export subventions avec détails
  exportSubventionsDetaillees: async (filters = {}, format = 'excel') => {
    return await statistiqueService.exportWithDetails('subventions', filters, format);
  },

  // ===============================
  // MÉTHODES STATISTIQUES PRINCIPALES
  // ===============================

  getStatistiques: async (endpoint, filters = {}) => {
    const cacheKey = `${endpoint}_${JSON.stringify(filters)}`;
    
    if (statistiqueService._pendingRequests.has(cacheKey)) {
      return await statistiqueService._pendingRequests.get(cacheKey);
    }

    const cached = statistiqueService._cache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < 30000) {
      return cached.data;
    }

    try {
      const requestPromise = statistiqueService._makeRequest(endpoint, filters);
      statistiqueService._pendingRequests.set(cacheKey, requestPromise);
      
      const result = await requestPromise;
      
      statistiqueService._cache.set(cacheKey, {
        data: result,
        timestamp: Date.now()
      });
      
      return result;
      
    } catch (error) {
      throw error;
    } finally {
      statistiqueService._pendingRequests.delete(cacheKey);
    }
  },

  getOverview: async (filters = {}) => {
    return await statistiqueService.getStatistiques('overview', filters);
  },

  getEleveurs: async (filters = {}) => {
    return await statistiqueService.getStatistiques('eleveurs', filters);
  },

  getCheptel: async (filters = {}) => {
    return await statistiqueService.getStatistiques('cheptel', filters);
  },

  getCooperatives: async (filters = {}) => {
    return await statistiqueService.getStatistiques('cooperatives', filters);
  },

  getSubventions: async (filters = {}) => {
    return await statistiqueService.getStatistiques('subventions', filters);
  },

  // ===============================
  // MÉTHODES UTILITAIRES
  // ===============================

  _makeRequest: async (endpoint, filters = {}) => {
    try {
      const queryParams = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key] && filters[key] !== '' && filters[key] !== null && filters[key] !== undefined) {
          queryParams.append(key, filters[key]);
        }
      });
      
      const queryString = queryParams.toString();
      const url = `${statistiqueService.baseURL}/${endpoint}${queryString ? `?${queryString}` : ''}`;
      
      const response = await api.get(url);
      return statistiqueService._normalizeResponse(response.data, endpoint);
      
    } catch (error) {
      throw statistiqueService._createDetailedError(error, endpoint);
    }
  },

  _normalizeResponse: (data, endpoint) => {
    if (!data) {
      return { stats: [], chartData: [], tableData: null };
    }

    if (data.success) {
      return {
        stats: data.stats || [],
        chartData: data.chartData || [],
        tableData: data.tableData || null,
        chartType: data.chartType || 'bar',
        message: data.message,
        meta: data.meta
      };
    }
    
    if (data.stats || data.chartData || data.tableData) {
      return {
        stats: data.stats || [],
        chartData: data.chartData || [],
        tableData: data.tableData || null,
        chartType: data.chartType || 'bar'
      };
    }
    
    if (Array.isArray(data)) {
      return {
        stats: [],
        chartData: data,
        tableData: null,
        chartType: 'bar'
      };
    }
    
    return {
      stats: [],
      chartData: [],
      tableData: null,
      raw: data
    };
  },

  _createDetailedError: (error, endpoint) => {
    let errorMessage = `Erreur lors du chargement des statistiques ${endpoint}`;
    
    if (error.code === 'ERR_NETWORK') {
      errorMessage = 'Serveur Laravel non accessible';
    } else if (error.response?.status === 404) {
      errorMessage = `Route statistiques/${endpoint} non trouvée`;
    } else if (error.response?.status === 403) {
      errorMessage = 'Accès refusé. Vérifiez vos permissions';
    } else if (error.response?.status === 401) {
      errorMessage = 'Session expirée. Reconnectez-vous';
    } else if (error.response?.status === 500) {
      errorMessage = 'Erreur serveur. Vérifiez les logs Laravel';
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    }

    const customError = new Error(errorMessage);
    customError.originalError = error;
    customError.status = error.response?.status;
    customError.endpoint = endpoint;
    return customError;
  },

  // Validation des filtres améliorée
  validateFilters: (filters) => {
    const validatedFilters = {};
    
    // Validation des dates
    ['dateDebut', 'dateFin'].forEach(dateKey => {
      if (filters[dateKey]) {
        try {
          const date = new Date(filters[dateKey]);
          if (!isNaN(date.getTime())) {
            // Format ISO pour l'envoi au serveur
            validatedFilters[dateKey] = date.toISOString().split('T')[0];
          }
        } catch (e) {
          console.warn(`${dateKey} invalide:`, filters[dateKey]);
        }
      }
    });
    
    // Validation des autres filtres
    const allowedFilters = [
      'province', 'commune', 'type', 'zone', 'espece', 'race',
      'type_aide', 'source', 'beneficiaire_type', 'beneficiaireType',
      'groupBy', 'analysisType'
    ];
    
    allowedFilters.forEach(key => {
      if (filters[key] && typeof filters[key] === 'string' && filters[key].trim()) {
        validatedFilters[key] = filters[key].trim();
      } else if (filters[key] && typeof filters[key] !== 'string') {
        validatedFilters[key] = filters[key];
      }
    });
    
    return validatedFilters;
  },

  // ===============================
  // GÉNÉRATION DE NOMS DE FICHIERS AMÉLIORÉE
  // ===============================

  _generateFileName: (reportType, format, includeDetails = true) => {
    const extension = format === 'excel' ? 'xlsx' : 'pdf';
    const date = new Date().toISOString().split('T')[0];
    const time = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
    
    const typeNames = {
      'eleveurs': 'eleveurs',
      'cheptel': 'cheptel',
      'cooperatives': 'cooperatives',
      'subventions': 'subventions',
      'aides-attribuees': 'aides-attribuees',
      'aides-par-beneficiaire': 'aides-par-beneficiaire',
      'aides-par-zone': 'aides-par-zone',
      'overview': 'vue-ensemble'
    };

    const typeName = typeNames[reportType] || reportType;
    const detailsSuffix = includeDetails ? '-detaille' : '-resume';
    
    return `rapport-${typeName}${detailsSuffix}_${date}_${time}.${extension}`;
  },

  // Notification améliorée avec contexte des détails
  _showExportNotification: (message, type = 'info') => {
    const emoji = {
      'info': 'ℹ️',
      'success': '✅',
      'error': '❌',
      'warning': '⚠️'
    };
    
    console.log(`${emoji[type]} ${message}`);
    
    // Notification navigateur
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Export de rapport', {
        body: message,
        icon: '/favicon.ico',
        tag: 'export-notification'
      });
    }
    
    // Event custom pour intégration UI
    const event = new CustomEvent('export-notification', {
      detail: { message, type, timestamp: new Date().toISOString() }
    });
    window.dispatchEvent(event);
  },

  _downloadFile: (blob, fileName, format) => {
    try {
      const mimeType = format === 'pdf' 
        ? 'application/pdf' 
        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      
      const file = blob.type === mimeType 
        ? blob 
        : new Blob([blob], { type: mimeType });
      
      const downloadUrl = window.URL.createObjectURL(file);
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setTimeout(() => {
        try {
          window.URL.revokeObjectURL(downloadUrl);
        } catch (e) {
          console.warn('Impossible de nettoyer l\'URL:', e);
        }
      }, 1000);
      
      return true;
      
    } catch (error) {
      console.error('❌ Erreur téléchargement:', error);
      return false;
    }
  },

  // ===============================
  // MÉTHODES POUR PRÉVISUALISER LA TAILLE DES DONNÉES
  // ===============================

  // Estimer la taille du rapport avant export
  estimateReportSize: async (reportType, filters = {}) => {
    try {
      const endpoint = `${reportType}/estimate`;
      const result = await statistiqueService.getStatistiques(endpoint, filters);
      
      return {
        estimatedRecords: result.estimatedRecords || 0,
        estimatedSize: result.estimatedSize || 'Inconnue',
        recommendedFormat: result.recommendedFormat || 'excel',
        processingTime: result.processingTime || 'Quelques secondes'
      };
    } catch (error) {
      console.warn('Impossible d\'estimer la taille:', error.message);
      return {
        estimatedRecords: 'Inconnu',
        estimatedSize: 'Inconnue',
        recommendedFormat: 'excel',
        processingTime: 'Variable'
      };
    }
  },

  clearCache: () => {
    statistiqueService._cache.clear();
    statistiqueService._pendingRequests.clear();
  }
};
// ============================================================================
// UTILITAIRES
// ============================================================================
export const utils = {
  // Fonction pour gérer les erreurs API de manière uniforme
  handleApiError: (error) => {
    console.error('Erreur API complète:', error);
    
    if (error.response) {
      // Le serveur a répondu avec un code d'erreur
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          return 'Session expirée. Veuillez vous reconnecter.';
        case 403:
          return 'Accès refusé. Vous n\'avez pas les permissions nécessaires.';
        case 404:
          return 'Ressource non trouvée.';
        case 419: // CSRF Token Mismatch
          return 'Erreur de sécurité. Veuillez rafraîchir la page et réessayer.';
        case 422:
          if (data.errors) {
            return Object.values(data.errors).flat().join(' ');
          }
          return data.message || 'Données invalides.';
        case 500:
          return 'Erreur interne du serveur. Veuillez réessayer plus tard.';
        default:
          return data.message || 'Une erreur est survenue.';
      }
    } else if (error.request) {
      // La requête a été envoyée mais aucune réponse n'a été reçue
      return 'Impossible de contacter le serveur. Vérifiez que l\'API Laravel est démarrée sur http://127.0.0.1:8000';
    } else {
      // Erreur de configuration de la requête
      return 'Erreur de configuration de la requête.';
    }
  },

  // Fonction pour formater les dates
  formatDate: (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('fr-FR');
  },

  // Fonction pour formater les montants
  formatCurrency: (amount) => {
    if (amount === null || amount === undefined) return '0 DH';
    return new Intl.NumberFormat('fr-MA', {
      style: 'currency',
      currency: 'MAD',
      minimumFractionDigits: 2
    }).format(amount);
  }
};

export default api;