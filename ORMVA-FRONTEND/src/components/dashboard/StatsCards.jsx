import React from 'react';
import { 
  Users, 
  PawPrint, 
  Building2, 
  DollarSign, 
} from 'lucide-react';

const StatsCards = ({ data, role }) => {
  // Calculate real statistics without fake data
  const calculateRealStats = () => {
    // Real animal count calculation - fixed to use eleveur.animaux structure
    let totalAnimaux = 0;
    if (data.eleveurs && Array.isArray(data.eleveurs)) {
      totalAnimaux = data.eleveurs.reduce((total, eleveur) => {
        // Sum up all animals for this eleveur
        const eleveurAnimaux = eleveur.animaux?.reduce((subTotal, animal) => {
          const nombre = animal.nombre || 0;
          return subTotal + (typeof nombre === 'number' ? nombre : parseInt(nombre) || 0);
        }, 0) || 0;
        return total + eleveurAnimaux;
      }, 0);
    }

    // Real subventions total calculation
    let totalSubventions = 0;
    if (data.subventions && Array.isArray(data.subventions)) {
      totalSubventions = data.subventions.reduce((sum, sub) => {
        const montant = sub.montant || sub.amount || sub.valeur || 0;
        let montantNum = 0;
        if (typeof montant === 'number') {
          montantNum = montant;
        } else if (typeof montant === 'string') {
          const cleanMontant = montant.replace(/[^\d.,]/g, '').replace(',', '.');
          montantNum = parseFloat(cleanMontant) || 0;
        }
        return sum + montantNum;
      }, 0);
    }

    // Real active counts
    const cooperativesActives = data.cooperatives?.length || 0;
    const eleveursActifs = data.eleveurs?.length || 0;

    return {
      totalAnimaux,
      totalSubventions,
      cooperativesActives,
      eleveursActifs
    };
  };

  const stats = calculateRealStats();

  // Format numbers without fake data
  const formatNumber = (num) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  // Format currency amounts
  const formatCurrency = (amount) => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M DH`;
    } else if (amount >= 1000) {
      return `${(amount / 1000).toFixed(0)}K DH`;
    }
    return `${Math.round(amount)} DH`;
  };

  // Define real stats for each role - removed fake trends
  const getStatsForRole = (role) => {
    const allStats = [
      // Stats for Administrators and Admin
      { 
        title: 'Utilisateurs Système', 
        value: data.utilisateurs?.length || 0,
        subtitle: 'Comptes actifs',
        icon: Users, 
        color: 'from-blue-500 to-blue-600',
        roles: ['admin', 'Administrateur']
      },
      
      // Stats for livestock management
      { 
        title: 'Éleveurs Partenaires', 
        value: data.eleveurs?.length || 0,
        subtitle: `${stats.eleveursActifs} enregistrés`,
        icon: Users, 
        color: 'from-emerald-500 to-green-600',
        roles: ['admin', 'Administrateur', 'agent_elevage']
      },
      { 
        title: 'Cheptel Total', 
        value: formatNumber(stats.totalAnimaux),
        subtitle: `${stats.totalAnimaux.toLocaleString()} têtes`,
        icon: PawPrint, 
        color: 'from-lime-500 to-green-600',
        roles: ['admin', 'Administrateur', 'agent_elevage']
      },
      
      // Stats for cooperative management - ONLY these 2 for agent_cooperative
      { 
        title: 'Coopératives', 
        value: data.cooperatives?.length || 0,
        subtitle: `${stats.cooperativesActives} enregistrées`,
        icon: Building2, 
        color: 'from-green-500 to-emerald-600',
        roles: ['admin', 'Administrateur', 'agent_cooperative']
      },
      { 
        title: 'Subventions', 
        value: formatCurrency(stats.totalSubventions),
        subtitle: `${data.subventions?.length || 0} dossiers`,
        icon: DollarSign, 
        color: 'from-green-600 to-emerald-700',
        roles: ['admin', 'Administrateur', 'agent_cooperative']
      }
    ];

    // Filter by role and limit display
    let filteredStats = allStats.filter(stat => stat.roles.includes(role));
    
    // For agent_cooperative: ONLY show Coopératives and Subventions (removed the other 2)
    if (role === 'agent_cooperative') {
      filteredStats = filteredStats.filter(stat => 
        stat.title === 'Coopératives' || stat.title === 'Subventions'
      );
    } else if (role === 'agent_elevage') {
      filteredStats = filteredStats.slice(0, 4);
    } else {
      filteredStats = filteredStats.slice(0, 5);
    }

    return filteredStats;
  };

  const statsToShow = getStatsForRole(role);

  // Responsive grid optimized for fewer cards
  const getGridCols = (statsCount) => {
    if (statsCount <= 2) return 'grid-cols-1 md:grid-cols-2';
    if (statsCount === 3) return 'grid-cols-1 md:grid-cols-3';
    if (statsCount === 4) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
    return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5';
  };

  return (
    <div className={`grid ${getGridCols(statsToShow.length)} gap-6 mb-8`}>
      {statsToShow.map((stat, index) => {
        const Icon = stat.icon;
        
        return (
          <div 
            key={index} 
            className="group bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg border border-green-100 p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2">
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {stat.value}
                </p>
                {stat.subtitle && (
                  <p className="text-xs text-gray-500 font-medium">
                    {stat.subtitle}
                  </p>
                )}
              </div>
              <div className={`p-3 rounded-2xl bg-gradient-to-r ${stat.color} group-hover:scale-110 transition-transform duration-300`}>
                <Icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;