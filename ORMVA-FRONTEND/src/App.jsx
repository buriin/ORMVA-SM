// App.jsx - VERSION CORRIGÉE AVEC NAVIGATION FIXÉE

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState, createContext, useContext } from 'react';

// Pages
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import HomePage from './pages/HomePage';

// Services
import { authService } from './services/api';

// Context pour l'utilisateur actuel
const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// Page Not Found simple
const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="text-center bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-8 max-w-md w-full">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          Page non trouvée
        </h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <div className="space-x-4">
          <a
            href="/dashboard"
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-lg transition-all duration-200 font-medium"
          >
            Retour au dashboard
          </a>
          <a
            href="/"
            className="inline-flex items-center px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200 font-medium"
          >
            Retour à l'accueil
          </a>
        </div>
      </div>
    </div>
  );
};

// Provider pour l'authentification
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      console.log('🔍 AuthProvider - Vérification auth...');
      
      try {
        const token = localStorage.getItem('auth_token');
        
        console.log('🎫 Token trouvé:', !!token);
        
        if (!token) {
          // Vérifier si on a des données de remember me
          const rememberData = authService.checkRememberMe();
          
          console.log('💾 Remember me data:', rememberData);
          
          if (rememberData.hasRememberData) {
            try {
              console.log('🔄 Tentative connexion automatique...');
              const response = await authService.loginWithRememberToken(
                rememberData.user, 
                rememberData.token
              );
              
              if (response.success) {
                console.log('✅ Connexion automatique réussie');
                const userResponse = await authService.getCurrentUser();
                setUser(userResponse.data.user);
                setLoading(false);
                return;
              }
            } catch (error) {
              console.error('❌ Erreur de connexion automatique:', error);
            }
          }
          
          console.log('❌ Pas de token valide');
          setUser(null);
          setLoading(false);
          return;
        }

        console.log('🔍 Vérification du token...');
        // Vérifier si le token est toujours valide
        const response = await authService.verifyToken();
        if (response.success) {
          console.log('✅ Token valide, récupération utilisateur...');
          const userResponse = await authService.getCurrentUser();
          console.log('👤 Utilisateur récupéré:', userResponse.data.user);
          setUser(userResponse.data.user);
        } else {
          console.log('❌ Token invalide');
          setUser(null);
        }
      } catch (error) {
        console.error('❌ Erreur de vérification du token:', error);
        localStorage.removeItem('auth_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (credentials) => {
    try {
      console.log('📝 AuthProvider - Tentative de login...');
      const response = await authService.login(credentials);
      if (response.success) {
        console.log('✅ AuthProvider - Login réussi, mise à jour état utilisateur');
        setUser(response.user);
      }
      return response;
    } catch (error) {
      console.error('❌ AuthProvider - Erreur login:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
    hasRole: (role) => user?.role === role,
    hasAnyRole: (roles) => roles.includes(user?.role)
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Composant pour protéger les routes - SANS LAYOUT
const ProtectedRoute = ({ children, requiredRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-lime-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Vérification de l'authentification...</p>
        </div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Vérifier les rôles si spécifiés
  if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-red-50 to-red-100 flex items-center justify-center p-4">
        <div className="text-center bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="text-red-500 text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Accès refusé</h2>
          <p className="text-gray-600 mb-4">
            Vous n'avez pas les permissions nécessaires pour accéder à cette page.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Rôle requis: {requiredRoles.join(' ou ')} | Votre rôle: {user.role}
          </p>
          <div className="space-y-3">
            <button
              onClick={() => window.location.href = '/dashboard'}
              className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
            >
              Retour au dashboard
            </button>
            <button
              onClick={() => window.location.href = '/'}
              className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all duration-200"
            >
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  // IMPORTANT: Retourner directement les children SANS layout wrapper
  return children;
};

// Composant pour rediriger les utilisateurs connectés vers le dashboard
const AuthRedirect = ({ children }) => {
  const { user, loading } = useAuth();

  console.log('AuthRedirect - État:', { user: !!user, loading, userRole: user?.role });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-lime-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }
  
  if (user) {
    console.log('✅ Utilisateur connecté, redirection vers dashboard');
    return <Navigate to="/dashboard" replace />;
  }
  
  console.log('❌ Pas d\'utilisateur, affichage page demandée');
  return children;
};

// COMPOSANT PRINCIPAL APP - NAVIGATION CORRIGÉE
export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Route racine - Page d'accueil */}
            <Route 
              path="/" 
              element={
                <AuthRedirect>
                  <HomePage />
                </AuthRedirect>
              } 
            />
            
            {/* Route de connexion */}
            <Route 
              path="/login" 
              element={
                <AuthRedirect>
                  <LoginPage />
                </AuthRedirect>
              } 
            />
            
            {/* Route du dashboard - PROTÉGÉE */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />

            {/* Page 404 */}
            <Route 
              path="/404" 
              element={<NotFound />}
            />

            {/* Route par défaut pour les URLs non trouvées */}
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}