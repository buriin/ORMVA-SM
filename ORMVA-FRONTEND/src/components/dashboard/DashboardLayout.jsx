import React from 'react';
import { 
  TreePine, 
  UserCheck, 
  Wheat, 
  HandHeart, 
  Banknote, 
  BarChart3, 
  Settings, 
  LogOut,
  Shield,
  Users,
  Leaf,
  FileText
} from 'lucide-react';

const DashboardLayout = ({ user, children, activeSection, setActiveSection, handleLogout, canAccessSection }) => {
  const getRoleLabel = (role) => {
    const roleLabels = {
      'admin': 'Administrateur Système',
      'Administrateur': 'Administrateur Général', 
      'agent_elevage': 'Agent Spécialisé Élevage',
      'agent_cooperative': 'Agent Spécialisé Coopératives',
      'eleveur': 'Éleveur Partenaire'
    };
    return roleLabels[role] || role;
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      'admin': 'from-purple-500 to-purple-600',
      'Administrateur': 'from-blue-500 to-blue-600',
      'agent_elevage': 'from-green-500 to-green-600', 
      'agent_cooperative': 'from-emerald-500 to-emerald-600',
      'eleveur': 'from-lime-500 to-lime-600'
    };
    return colors[role] || 'from-gray-500 to-gray-600';
  };

  const getMenuItems = (role) => {
    const baseItems = [
      { 
        id: 'overview', 
        label: 'Vue d\'ensemble', 
        icon: BarChart3,
        description: 'Tableau de bord principal'
      }
    ];

    const allMenuItems = {
      'users': { 
        id: 'users', 
        label: 'Gestion Utilisateurs', 
        icon: Settings,
        description: 'Administration des comptes',
        roles: ['admin', 'Administrateur']
      },
      'eleveurs': { 
        id: 'eleveurs', 
        label: 'Éleveurs', 
        icon: UserCheck,
        description: 'Gestion des éleveurs',
        roles: ['admin', 'Administrateur', 'agent_elevage']
      },
      'cheptel': { 
        id: 'cheptel', 
        label: 'Cheptel', 
        icon: Wheat,
        description: 'Suivi du bétail',
        roles: ['admin', 'Administrateur', 'agent_elevage']
      },
      'cooperatives': { 
        id: 'cooperatives', 
        label: 'Coopératives', 
        icon: HandHeart,
        description: 'Organisations collectives',
        roles: ['admin', 'Administrateur', 'agent_cooperative']
      },
      'subventions': { 
        id: 'subventions', 
        label: 'Subventions', 
        icon: Banknote,
        description: 'Aides et financements',
        roles: ['admin', 'Administrateur', 'agent_cooperative']
      },
      'rapports': { 
        id: 'rapports', 
        label: 'Rapports', 
        icon: FileText,
        description: 'Analyses et statistiques',
        roles: ['admin', 'Administrateur', 'agent_elevage', 'agent_cooperative']
      }
    };

    // Filtrer les items selon les permissions du rôle
    const userMenuItems = [...baseItems];
    Object.values(allMenuItems).forEach(item => {
      if (canAccessSection && canAccessSection(item.id)) {
        userMenuItems.push(item);
      }
    });

    return userMenuItems;
  };

  const menuItems = getMenuItems(user?.role);

  const getContextualTitle = (role) => {
    const titles = {
      'admin': 'Centre de Contrôle Principal',
      'Administrateur': 'Administration ORMVA',
      'agent_elevage': 'Gestion de l\'Élevage',
      'agent_cooperative': 'Gestion Coopérative',
      'eleveur': 'Espace Personnel'
    };
    return titles[role] || 'Dashboard';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header professionnel amélioré */}
      <header className="bg-white/90 backdrop-blur-xl shadow-lg border-b border-green-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-18 py-3">
            {/* Logo et titre contextuels */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="p-3 bg-gradient-to-r from-green-600 via-emerald-600 to-green-700 rounded-2xl shadow-lg">
                    <TreePine className="h-8 w-8 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-lime-400 to-green-500 rounded-full flex items-center justify-center">
                    <Leaf className="h-2 w-2 text-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-green-700 to-emerald-700 bg-clip-text text-transparent">
                    ORMVA Souss-Massa
                  </h1>
                  <p className="text-sm text-gray-600 font-medium">
                    {getContextualTitle(user?.role)}
                  </p>
                </div>
              </div>
            </div>

            {/* Profil utilisateur amélioré */}
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-base font-bold text-gray-900">
                    {user?.nom || user?.agent_nom || 'Utilisateur'}
                  </p>
                  <div className={`px-3 py-1 rounded-full text-xs font-semibold text-white bg-gradient-to-r ${getRoleBadgeColor(user?.role)} shadow-sm`}>
                    <Shield className="h-3 w-3 inline mr-1" />
                    {getRoleLabel(user?.role)}
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  Session active • {new Date().toLocaleDateString('fr-FR')}
                </p>
              </div>
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <LogOut className="h-4 w-4" />
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar professionnel amélioré */}
        <aside className="w-72 bg-white/90 backdrop-blur-xl shadow-xl border-r border-green-100 min-h-screen">
          <nav className="p-6">
            {/* Titre de navigation */}
            <div className="mb-6">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Users className="h-4 w-4" />
                Navigation Principale
              </h3>
            </div>

            <div className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full group flex items-center gap-4 px-4 py-4 rounded-xl text-left transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-xl transform scale-105'
                        : 'text-gray-700 hover:bg-green-50 hover:shadow-md hover:scale-102'
                    }`}
                  >
                    <div className={`p-2 rounded-lg transition-all duration-300 ${
                      isActive 
                        ? 'bg-white/20' 
                        : 'bg-green-100 group-hover:bg-green-200'
                    }`}>
                      <Icon className={`h-5 w-5 ${
                        isActive ? 'text-white' : 'text-green-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className={`font-semibold ${
                        isActive ? 'text-white' : 'text-gray-900 group-hover:text-green-700'
                      }`}>
                        {item.label}
                      </div>
                      {item.description && (
                        <div className={`text-xs ${
                          isActive ? 'text-green-100' : 'text-gray-500 group-hover:text-green-600'
                        }`}>
                          {item.description}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Informations contextuelles en bas */}
            <div className="mt-8 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-lg bg-gradient-to-r ${getRoleBadgeColor(user?.role)}`}>
                  <Shield className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">Accès Autorisé</div>
                  <div className="text-xs text-gray-600">{menuItems.length - 1} sections disponibles</div>
                </div>
              </div>
            </div>
          </nav>
        </aside>

        {/* Contenu principal */}
        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;