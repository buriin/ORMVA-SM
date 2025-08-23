import React from 'react';
import StatsCards from '../StatsCards';
import { 
  Calendar, 
  MapPin, 
  Users, 
  CheckCircle, 
  Clock,
  Target,
  Activity
} from 'lucide-react';

const OverviewSection = ({ data, user }) => {
  // Get real recent activities from actual data based on role
  const getRealRecentActivities = () => {
    const activities = [];
    
    if (user?.role === 'agent_elevage') {
      // Activities for livestock management
      
      // Recent eleveurs (real data)
      if (data.eleveurs?.length > 0) {
        const recentEleveurs = data.eleveurs
          .sort((a, b) => new Date(b.created_at || b.date_enregistrement) - new Date(a.created_at || a.date_enregistrement))
          .slice(0, 2);
        
        recentEleveurs.forEach(eleveur => {
          const createdDate = new Date(eleveur.created_at || eleveur.date_enregistrement);
          const timeAgo = getTimeAgo(createdDate);
          activities.push({
            type: 'eleveur',
            message: `Éleveur "${eleveur.nom_complet || eleveur.nom}" enregistré`,
            time: timeAgo,
            icon: Users,
            color: 'text-green-600 bg-green-100'
          });
        });
      }
      
      // Recent animals (real data)
      if (data.animaux?.length > 0) {
        const recentAnimaux = data.animaux
          .sort((a, b) => new Date(b.created_at || b.date_ajout) - new Date(a.created_at || a.date_ajout))
          .slice(0, 2);
        
        recentAnimaux.forEach(animal => {
          const createdDate = new Date(animal.created_at || animal.date_ajout);
          const timeAgo = getTimeAgo(createdDate);
          activities.push({
            type: 'animal',
            message: `${animal.nombre || 1} ${animal.type_animal || 'animaux'} ajouté(s)`,
            time: timeAgo,
            icon: Activity,
            color: 'text-blue-600 bg-blue-100'
          });
        });
      }
    } else {
      // Activities for cooperative management
      
      // Recent cooperatives (real data)
      if (data.cooperatives?.length > 0) {
        const recentCoops = data.cooperatives
          .sort((a, b) => new Date(b.created_at || b.date_creation) - new Date(a.created_at || a.date_creation))
          .slice(0, 2);
        
        recentCoops.forEach(coop => {
          const createdDate = new Date(coop.created_at || coop.date_creation);
          const timeAgo = getTimeAgo(createdDate);
          activities.push({
            type: 'cooperative',
            message: `Coopérative "${coop.nom}" enregistrée`,
            time: timeAgo,
            icon: Users,
            color: 'text-green-600 bg-green-100'
          });
        });
      }
      
      // Recent subventions (real data)
      if (data.subventions?.length > 0) {
        const recentSubs = data.subventions
          .sort((a, b) => new Date(b.created_at || b.date_demande) - new Date(a.created_at || a.date_demande))
          .slice(0, 2);
        
        recentSubs.forEach(sub => {
          const createdDate = new Date(sub.created_at || sub.date_demande);
          const timeAgo = getTimeAgo(createdDate);
          activities.push({
            type: 'subvention',
            message: `Dossier de subvention ${sub.statut || 'soumis'}`,
            time: timeAgo,
            icon: Clock,
            color: 'text-blue-600 bg-blue-100'
          });
        });
      }
    }
    
    // If no recent activities, show system status
    if (activities.length === 0) {
      activities.push({
        type: 'system',
        message: 'Système de gestion opérationnel',
        time: 'maintenant',
        icon: CheckCircle,
        color: 'text-green-600 bg-green-100'
      });
    }
    
    return activities.slice(0, 4);
  };

  // Calculate time ago helper function
  const getTimeAgo = (date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} heure${hours > 1 ? 's' : ''}`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days} jour${days > 1 ? 's' : ''}`;
    }
  };

  // Calculate real performance metrics based on role
  const getRealPerformanceMetrics = () => {
    if (user?.role === 'agent_elevage') {
      // Metrics for livestock management
      const totalEleveurs = data.eleveurs?.length || 0;
      
      // Calculate total animals from each eleveur's animaux relationship
      const totalAnimaux = data.eleveurs?.reduce((total, eleveur) => {
        // Sum up all animals for this eleveur
        const eleveurAnimaux = eleveur.animaux?.reduce((subTotal, animal) => {
          const nombre = animal.nombre || 0;
          return subTotal + (typeof nombre === 'number' ? nombre : parseInt(nombre) || 0);
        }, 0) || 0;
        return total + eleveurAnimaux;
      }, 0) || 0;
      
      // Count active eleveurs
      const eleveursActifs = data.eleveurs?.filter(eleveur => 
        eleveur.statut === 'actif' || eleveur.statut === 'active' || !eleveur.statut
      )?.length || totalEleveurs;

      return [
        {
          label: 'Éleveurs',
          value: totalEleveurs,
          subtitle: `${eleveursActifs} actifs`,
          color: 'green'
        },
        {
          label: 'Cheptel',
          value: totalAnimaux.toLocaleString(),
          subtitle: 'Têtes de bétail',
          color: 'blue'
        },
        {
          label: 'Exploitations',
          value: totalEleveurs,
          subtitle: 'Exploitations suivies',
          color: 'emerald'
        }
      ];
    } else {
      // Metrics for cooperative management
      const totalCooperatives = data.cooperatives?.length || 0;
      const totalSubventions = data.subventions?.length || 0;
      
      // Calculate total members across all cooperatives
      const totalEleveurs = data.cooperatives?.reduce((total, cooperative) => {
        const membresCount = cooperative.eleveurs?.length || 
                            cooperative.membres?.length || 
                            cooperative.eleveurs_count || 
                            cooperative.membres_count || 
                            0;
        return total + membresCount;
      }, 0) || 0;
      
      // Calculate real subvention amount
      const totalMontant = data.subventions?.reduce((sum, sub) => {
        const montant = parseFloat(sub.montant || 0);
        return sum + montant;
      }, 0) || 0;

      return [
        {
          label: 'Coopératives',
          value: totalCooperatives,
          subtitle: 'Total enregistrées',
          color: 'green'
        },
        {
          label: 'Subventions',
          value: `${(totalMontant / 1000).toFixed(0)}K DH`,
          subtitle: `${totalSubventions} dossiers`,
          color: 'blue'
        },
        {
          label: 'Éleveurs',
          value: totalEleveurs,
          subtitle: 'Membres coopératives',
          color: 'emerald'
        }
      ];
    }
  };

  const getContextualTitle = (role) => {
    const titles = {
      'admin': 'Centre de Contrôle - Vue d\'Ensemble Générale',
      'Administrateur': 'Tableau de Bord - Administration ORMVA',
      'agent_elevage': 'Gestion de l\'Élevage - Suivi du Cheptel',
      'agent_cooperative': 'Gestion Coopérative - Développement Rural',
      'eleveur': 'Espace Personnel - Mon Exploitation'
    };
    return titles[role] || 'Tableau de Bord';
  };

  const activities = getRealRecentActivities();
  const metrics = getRealPerformanceMetrics();
  const currentDate = new Date().toLocaleDateString('fr-FR', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 rounded-2xl p-8 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              {getContextualTitle(user?.role)}
            </h1>
            <p className="text-green-100 text-lg font-medium mb-4">
              Bienvenue, {user?.nom || user?.agent_nom || 'Utilisateur'}
            </p>
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{currentDate}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>Région Souss-Massa</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
              <div className="text-2xl font-bold">
                {(data.eleveurs?.length || 0) + (data.cooperatives?.length || 0)}
              </div>
              <div className="text-green-100 text-sm">
                Partenaires Total
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real Stats Cards */}
      <StatsCards data={data} role={user?.role} />

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Real Recent Activities */}
        <div className="xl:col-span-2 bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-green-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Activité Récente</h3>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Activity className="h-4 w-4" />
              Données réelles
            </div>
          </div>
          
          <div className="space-y-4">
            {activities.map((activity, index) => {
              const Icon = activity.icon;
              return (
                <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200">
                  <div className={`p-2 rounded-lg ${activity.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-900 font-medium">{activity.message}</p>
                    <p className="text-gray-500 text-sm">Il y a {activity.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Real Performance Metrics */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-green-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Résumé</h3>
            <Target className="h-5 w-5 text-green-600" />
          </div>
          
          <div className="space-y-6">
            {metrics.map((metric, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{metric.label}</span>
                  <span className="text-lg font-bold text-gray-900">{metric.value}</span>
                </div>
                {metric.subtitle && (
                  <div className="text-xs text-gray-500">
                    {metric.subtitle}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Real Status Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <h4 className="text-lg font-semibold text-green-800">État du Système</h4>
          </div>
          <div className="space-y-2">
            {user?.role === 'agent_elevage' ? (
              <>
                <p className="text-green-700 text-sm">
                  • {data.eleveurs?.length || 0} éleveurs enregistrés
                </p>
                <p className="text-green-700 text-sm">
                  • {data.eleveurs?.reduce((total, eleveur) => {
                    const eleveurAnimaux = eleveur.animaux?.reduce((subTotal, animal) => {
                      return subTotal + (animal.nombre || 0);
                    }, 0) || 0;
                    return total + eleveurAnimaux;
                  }, 0) || 0} têtes de bétail
                </p>
                <p className="text-green-700 text-sm">
                  • {data.eleveurs?.filter(e => e.statut === 'actif' || !e.statut)?.length || data.eleveurs?.length || 0} exploitations actives
                </p>
              </>
            ) : (
              <>
                <p className="text-green-700 text-sm">
                  • {data.cooperatives?.length || 0} coopératives enregistrées
                </p>
                <p className="text-green-700 text-sm">
                  • {data.subventions?.length || 0} dossiers de subvention
                </p>
                <p className="text-green-700 text-sm">
                  • {data.cooperatives?.reduce((total, coop) => total + (coop.eleveurs?.length || coop.membres?.length || coop.eleveurs_count || coop.membres_count || 0), 0) || 0} membres coopératives
                </p>
              </>
            )}
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Activity className="h-5 w-5 text-blue-600" />
            </div>
            <h4 className="text-lg font-semibold text-blue-800">Activité Récente</h4>
          </div>
          <div className="space-y-2">
            {user?.role === 'agent_elevage' ? (
              <>
                <p className="text-blue-700 text-sm">
                  • Dernier éleveur: {data.eleveurs?.[0]?.nom_complet || data.eleveurs?.[0]?.nom || 'Aucun'}
                </p>
                <p className="text-blue-700 text-sm">
                  • Suivi du cheptel à jour
                </p>
              </>
            ) : (
              <>
                <p className="text-blue-700 text-sm">
                  • Dernière coopérative: {data.cooperatives?.[0]?.nom || 'Aucune'}
                </p>
                <p className="text-blue-700 text-sm">
                  • Système opérationnel et à jour
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewSection;