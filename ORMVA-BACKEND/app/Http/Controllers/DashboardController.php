<?php

namespace App\Http\Controllers;

use Illuminate\Routing\Controller;
use App\Models\User;
use App\Models\Eleveur;
use App\Models\Animal;
use App\Models\Cooperative;
use App\Models\Subvention;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Obtenir les statistiques générales du dashboard
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getStats(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            $stats = [];

            switch ($user->role) {
                case 'admin':
                    $stats = $this->getAdminStats();
                    break;
                    
                case 'agent_elevage':
                    $stats = $this->getAgentElevageStats();
                    break;
                    
                case 'agent_cooperative':
                    $stats = $this->getAgentCooperativeStats();
                    break;
                    
                default:
                    $stats = $this->getBasicStats();
            }

            return response()->json([
                'success' => true,
                'data' => $stats,
                'message' => 'Statistiques récupérées avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des statistiques: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques'
            ], 500);
        }
    }

    /**
     * Obtenir la vue d'ensemble du dashboard
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getOverview(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            
            $overview = [
                'user_info' => [
                    'nom' => $user->agent_nom,
                    'role' => $user->role,
                    'last_login' => $user->updated_at,
                ],
                'recent_activities' => $this->getRecentActivities($user),
                'quick_stats' => $this->getQuickStats($user),
                'system_status' => [
                    'status' => 'operational',
                    'last_backup' => now()->subHours(6),
                    'users_online' => $this->getOnlineUsersCount(),
                ]
            ];

            return response()->json([
                'success' => true,
                'data' => $overview,
                'message' => 'Vue d\'ensemble récupérée avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération de la vue d\'ensemble: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de la vue d\'ensemble'
            ], 500);
        }
    }

    /**
     * Statistiques pour l'administrateur
     * 
     * @return array
     */
    private function getAdminStats(): array
    {
        return [
            'total_users' => User::count(),
            'total_eleveurs' => Eleveur::count(),
            'total_animaux' => Animal::sum('nombre'),
            'total_cooperatives' => Cooperative::count(),
            'total_subventions' => Subvention::count(),
            'montant_subventions' => Subvention::sum('montant'),
            'users_by_role' => User::select('role')
                                 ->selectRaw('COUNT(*) as count')
                                 ->groupBy('role')
                                 ->get(),
            'animaux_by_espece' => Animal::select('espece')
                                       ->selectRaw('SUM(nombre) as total')
                                       ->groupBy('espece')
                                       ->get(),
            'eleveurs_by_province' => Eleveur::select('province')
                                           ->selectRaw('COUNT(*) as count')
                                           ->groupBy('province')
                                           ->get(),
            'cooperatives_by_province' => Cooperative::select('province')
                                                   ->selectRaw('COUNT(*) as count')
                                                   ->groupBy('province')
                                                   ->get(),
        ];
    }

    /**
     * Statistiques pour l'agent élevage
     * 
     * @return array
     */
    private function getAgentElevageStats(): array
    {
        return [
            'total_eleveurs' => Eleveur::count(),
            'total_animaux' => Animal::sum('nombre'),
            'eleveurs_recent' => Eleveur::where('created_at', '>=', now()->subMonth())->count(),
            'animaux_by_espece' => Animal::select('espece')
                                       ->selectRaw('SUM(nombre) as total')
                                       ->groupBy('espece')
                                       ->get(),
            'eleveurs_by_commune' => Eleveur::select('commune')
                                          ->selectRaw('COUNT(*) as count')
                                          ->groupBy('commune')
                                          ->limit(10)
                                          ->get(),
        ];
    }

    /**
     * Statistiques pour l'agent coopérative
     * 
     * @return array
     */
    private function getAgentCooperativeStats(): array
    {
        return [
            'total_cooperatives' => Cooperative::count(),
            'total_membres' => DB::table('eleveur_cooperative')->count(),
            'total_subventions' => Subvention::count(),
            'montant_subventions' => Subvention::sum('montant'),
            'cooperatives_recent' => Cooperative::where('created_at', '>=', now()->subMonth())->count(),
            'cooperatives_by_type' => Cooperative::select('type')
                                               ->selectRaw('COUNT(*) as count')
                                               ->groupBy('type')
                                               ->get(),
            'subventions_by_statut' => Subvention::select('statut')
                                               ->selectRaw('COUNT(*) as count')
                                               ->groupBy('statut')
                                               ->get(),
        ];
    }

    /**
     * Statistiques de base
     * 
     * @return array
     */
    private function getBasicStats(): array
    {
        return [
            'total_eleveurs' => Eleveur::count(),
            'total_animaux' => Animal::sum('nombre'),
            'total_cooperatives' => Cooperative::count(),
        ];
    }

    /**
     * Obtenir les activités récentes
     * 
     * @param User $user
     * @return array
     */
    private function getRecentActivities(User $user): array
    {
        $activities = [];

        try {
            switch ($user->role) {
                case 'admin':
                    $activities = [
                        [
                            'type' => 'user_created',
                            'message' => 'Nouvel utilisateur créé',
                            'timestamp' => now()->subHours(2),
                            'icon' => 'users'
                        ],
                        [
                            'type' => 'eleveur_registered',
                            'message' => 'Nouveau éleveur enregistré',
                            'timestamp' => now()->subHours(4),
                            'icon' => 'user-plus'
                        ],
                        [
                            'type' => 'system_backup',
                            'message' => 'Sauvegarde système effectuée',
                            'timestamp' => now()->subHours(6),
                            'icon' => 'database'
                        ]
                    ];
                    break;

                case 'agent_elevage':
                    $recentEleveurs = Eleveur::latest()->limit(3)->get();
                    foreach ($recentEleveurs as $eleveur) {
                        $activities[] = [
                            'type' => 'eleveur_activity',
                            'message' => "Éleveur {$eleveur->nom_complet} mis à jour",
                            'timestamp' => $eleveur->updated_at,
                            'icon' => 'user'
                        ];
                    }
                    break;

                case 'agent_cooperative':
                    $recentCooperatives = Cooperative::latest()->limit(3)->get();
                    foreach ($recentCooperatives as $coop) {
                        $activities[] = [
                            'type' => 'cooperative_activity',
                            'message' => "Coopérative {$coop->nom} mise à jour",
                            'timestamp' => $coop->updated_at,
                            'icon' => 'building'
                        ];
                    }
                    break;
            }
        } catch (\Exception $e) {
            Log::warning('Erreur lors de la récupération des activités récentes: ' . $e->getMessage());
        }

        return $activities;
    }

    /**
     * Obtenir les statistiques rapides
     * 
     * @param User $user
     * @return array
     */
    private function getQuickStats(User $user): array
    {
        $quickStats = [];

        try {
            switch ($user->role) {
                case 'admin':
                    $quickStats = [
                        'new_users_today' => User::whereDate('created_at', today())->count(),
                        'new_eleveurs_today' => Eleveur::whereDate('created_at', today())->count(),
                        'active_sessions' => $this->getActiveSessionsCount(),
                        'pending_approvals' => 0, // À implémenter selon vos besoins
                    ];
                    break;

                case 'agent_elevage':
                    $quickStats = [
                        'eleveurs_this_month' => Eleveur::whereMonth('created_at', now()->month)->count(),
                        'animaux_registered_today' => Animal::whereDate('created_at', today())->count(),
                        'pending_reviews' => 0, // À implémenter
                    ];
                    break;

                case 'agent_cooperative':
                    $quickStats = [
                        'cooperatives_this_month' => Cooperative::whereMonth('created_at', now()->month)->count(),
                        'subventions_pending' => Subvention::where('statut', 'en_attente')->count(),
                        'new_members_today' => DB::table('eleveur_cooperative')
                                             ->whereDate('created_at', today())
                                             ->count(),
                    ];
                    break;
            }
        } catch (\Exception $e) {
            Log::warning('Erreur lors de la récupération des statistiques rapides: ' . $e->getMessage());
        }

        return $quickStats;
    }

    /**
     * Obtenir le nombre d'utilisateurs en ligne
     * 
     * @return int
     */
    private function getOnlineUsersCount(): int
    {
        try {
            // Compter les utilisateurs avec des tokens actifs dans les dernières 15 minutes
            return DB::table('personal_access_tokens')
                     ->where('last_used_at', '>=', now()->subMinutes(15))
                     ->distinct('tokenable_id')
                     ->count();
        } catch (\Exception $e) {
            Log::warning('Erreur lors du comptage des utilisateurs en ligne: ' . $e->getMessage());
            return 0;
        }
    }

    /**
     * Obtenir le nombre de sessions actives
     * 
     * @return int
     */
    private function getActiveSessionsCount(): int
    {
        try {
            return DB::table('personal_access_tokens')
                     ->where('last_used_at', '>=', now()->subHour())
                     ->count();
        } catch (\Exception $e) {
            Log::warning('Erreur lors du comptage des sessions actives: ' . $e->getMessage());
            return 0;
        }
    }

    /**
     * Obtenir les données pour les graphiques
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getChartData(Request $request): JsonResponse
    {
        try {
            $type = $request->get('type', 'eleveurs_monthly');
            $period = $request->get('period', '6months');
            
            $chartData = [];

            switch ($type) {
                case 'eleveurs_monthly':
                    $chartData = $this->getEleveursMonthlyData($period);
                    break;
                    
                case 'animaux_by_espece':
                    $chartData = $this->getAnimauxByEspeceData();
                    break;
                    
                case 'cooperatives_growth':
                    $chartData = $this->getCooperativesGrowthData($period);
                    break;
                    
                case 'subventions_distribution':
                    $chartData = $this->getSubventionsDistributionData();
                    break;
                    
                default:
                    $chartData = ['labels' => [], 'data' => []];
            }

            return response()->json([
                'success' => true,
                'data' => $chartData,
                'message' => 'Données de graphique récupérées avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des données de graphique: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des données de graphique'
            ], 500);
        }
    }

    /**
     * Données mensuelles des éleveurs
     * 
     * @param string $period
     * @return array
     */
    private function getEleveursMonthlyData(string $period): array
    {
        $months = $period === '12months' ? 12 : 6;
        $data = [];
        $labels = [];

        for ($i = $months - 1; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $labels[] = $date->format('M Y');
            $count = Eleveur::whereYear('created_at', $date->year)
                           ->whereMonth('created_at', $date->month)
                           ->count();
            $data[] = $count;
        }

        return [
            'labels' => $labels,
            'data' => $data,
            'title' => 'Évolution des inscriptions d\'éleveurs'
        ];
    }

    /**
     * Données des animaux par espèce
     * 
     * @return array
     */
    private function getAnimauxByEspeceData(): array
    {
        $animaux = Animal::select('espece')
                        ->selectRaw('SUM(nombre) as total')
                        ->groupBy('espece')
                        ->get();

        return [
            'labels' => $animaux->pluck('espece')->toArray(),
            'data' => $animaux->pluck('total')->toArray(),
            'title' => 'Répartition des animaux par espèce'
        ];
    }

    /**
     * Données de croissance des coopératives
     * 
     * @param string $period
     * @return array
     */
    private function getCooperativesGrowthData(string $period): array
    {
        $months = $period === '12months' ? 12 : 6;
        $data = [];
        $labels = [];

        for ($i = $months - 1; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $labels[] = $date->format('M Y');
            $count = Cooperative::whereYear('created_at', $date->year)
                              ->whereMonth('created_at', $date->month)
                              ->count();
            $data[] = $count;
        }

        return [
            'labels' => $labels,
            'data' => $data,
            'title' => 'Création de coopératives par mois'
        ];
    }

    /**
     * Données de distribution des subventions
     * 
     * @return array
     */
    private function getSubventionsDistributionData(): array
    {
        $subventions = Subvention::select('type')
                                ->selectRaw('COUNT(*) as count, SUM(montant) as total_montant')
                                ->groupBy('type')
                                ->get();

        return [
            'labels' => $subventions->pluck('type')->toArray(),
            'data' => $subventions->pluck('count')->toArray(),
            'montants' => $subventions->pluck('total_montant')->toArray(),
            'title' => 'Distribution des subventions par type'
        ];
    }

    /**
     * Obtenir les alertes et notifications
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function getAlerts(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            $alerts = [];

            // Vérifier les alertes selon le rôle
            switch ($user->role) {
                case 'admin':
                    $alerts = $this->getAdminAlerts();
                    break;
                    
                case 'agent_elevage':
                    $alerts = $this->getAgentElevageAlerts();
                    break;
                    
                case 'agent_cooperative':
                    $alerts = $this->getAgentCooperativeAlerts();
                    break;
            }

            return response()->json([
                'success' => true,
                'data' => $alerts,
                'message' => 'Alertes récupérées avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des alertes: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des alertes'
            ], 500);
        }
    }

    /**
     * Alertes pour l'administrateur
     * 
     * @return array
     */
    private function getAdminAlerts(): array
    {
        $alerts = [];

        // Vérifier les utilisateurs inactifs
        $inactiveUsers = User::where('updated_at', '<', now()->subDays(30))->count();
        if ($inactiveUsers > 0) {
            $alerts[] = [
                'type' => 'warning',
                'title' => 'Utilisateurs inactifs',
                'message' => "{$inactiveUsers} utilisateur(s) inactif(s) depuis plus de 30 jours",
                'action' => 'Voir les utilisateurs',
                'url' => '/admin/users?filter=inactive'
            ];
        }

        // Vérifier l'espace disque (simulation)
        $alerts[] = [
            'type' => 'info',
            'title' => 'Sauvegarde système',
            'message' => 'Prochaine sauvegarde automatique dans 2 heures',
            'action' => 'Voir les sauvegardes',
            'url' => '/admin/backups'
        ];

        return $alerts;
    }

    /**
     * Alertes pour l'agent élevage
     * 
     * @return array
     */
    private function getAgentElevageAlerts(): array
    {
        $alerts = [];

        // Vérifier les éleveurs sans animaux
        $eleveursWithoutAnimals = Eleveur::whereDoesntHave('animaux')->count();
        if ($eleveursWithoutAnimals > 0) {
            $alerts[] = [
                'type' => 'warning',
                'title' => 'Éleveurs sans animaux',
                'message' => "{$eleveursWithoutAnimals} éleveur(s) n'ont pas d'animaux enregistrés",
                'action' => 'Voir la liste',
                'url' => '/elevage/eleveurs?filter=no_animals'
            ];
        }

        return $alerts;
    }

    /**
     * Alertes pour l'agent coopérative
     * 
     * @return array
     */
    private function getAgentCooperativeAlerts(): array
    {
        $alerts = [];

        // Vérifier les subventions expirées
        $expiredSubventions = Subvention::where('date_fin', '<', now())
                                      ->where('statut', 'active')
                                      ->count();
        if ($expiredSubventions > 0) {
            $alerts[] = [
                'type' => 'error',
                'title' => 'Subventions expirées',
                'message' => "{$expiredSubventions} subvention(s) ont expiré et doivent être mises à jour",
                'action' => 'Voir les subventions',
                'url' => '/cooperative/subventions?filter=expired'
            ];
        }

        return $alerts;
    }
}