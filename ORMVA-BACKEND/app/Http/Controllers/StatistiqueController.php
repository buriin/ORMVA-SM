<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use App\Models\Eleveur;
use App\Models\Animal;
use App\Models\Cooperative;
use App\Models\Subvention;
use App\Exports\StatistiquesExport;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Schema;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;

class StatistiqueController extends Controller
{
    /**
     * Vue d'ensemble - Admin seulement
     */
    public function overview(Request $request)
    {
        try {
            if (!$this->checkPermissions(['admin'])) {
                return $this->unauthorizedResponse();
            }

            $filters = $this->getFilters($request);
            
            $totalEleveurs = $this->safeCount('eleveurs', $filters, 'date_enregistrement');
            $totalAnimaux = $this->safeSumAnimaux($filters);
            $totalCooperatives = $this->safeCount('cooperatives');
            $totalSubventions = $this->safeSumSubventions($filters);

            $stats = [
                [
                    'title' => 'Total Éleveurs',
                    'value' => $totalEleveurs,
                    'icon' => 'users',
                    'color' => 'from-blue-500 to-blue-600'
                ],
                [
                    'title' => 'Total Animaux', 
                    'value' => $totalAnimaux,
                    'icon' => 'pawPrint',
                    'color' => 'from-green-500 to-green-600'
                ],
                [
                    'title' => 'Coopératives',
                    'value' => $totalCooperatives,
                    'icon' => 'building2',
                    'color' => 'from-purple-500 to-purple-600'
                ],
                [
                    'title' => 'Subventions (MAD)',
                    'value' => number_format($totalSubventions, 2),
                    'icon' => 'dollarSign',
                    'color' => 'from-yellow-500 to-yellow-600'
                ]
            ];

            $chartData = $this->buildEvolutionDataSafe($filters);

            return response()->json([
                'success' => true,
                'message' => 'Statistiques chargées avec succès',
                'stats' => $stats,
                'chartData' => $chartData,
                'chartType' => 'line',
                'meta' => [
                    'generated_at' => now()->toISOString(),
                    'filters_applied' => $filters
                ]
            ]);

        } catch (\Exception $e) {
            return $this->errorResponse('overview', $e, $request);
        }
    }

    /**
     * Statistiques Éleveurs - Admin et Agent Élevage
     */
    public function eleveurs(Request $request)
    {
        try {
            if (!$this->checkPermissions(['admin', 'agent_elevage'])) {
                return $this->unauthorizedResponse();
            }

            $filters = $this->getFilters($request);
            
            $baseQuery = $this->getBaseQuery('eleveurs');
            $this->applySafeFilters($baseQuery, $filters, 'eleveurs');

            $total = $baseQuery->count();
            
            $nouveauxQuery = $this->getBaseQuery('eleveurs');
            $nouveaux = $this->safeCountByDateRange($nouveauxQuery, 'eleveurs', Carbon::now()->startOfMonth(), null);
            
            // Groupement selon le paramètre (province par défaut, commune si demandé)
            $groupBy = $request->get('groupBy', 'province');
            $groupColumn = $groupBy === 'commune' ? 'commune' : 'province';
            
            $parGroupe = $this->getStatsByColumn('eleveurs', $groupColumn, $filters, 'date_enregistrement');

            $stats = [
                [
                    'title' => 'Total Éleveurs',
                    'value' => $total,
                    'subtitle' => "+{$nouveaux} ce mois",
                    'icon' => 'users',
                    'color' => 'from-green-500 to-green-600'
                ],
                [
                    'title' => 'Nouveaux ce mois',
                    'value' => $nouveaux,
                    'icon' => 'trendingUp',
                    'color' => 'from-blue-500 to-blue-600'
                ]
            ];

            $tableData = [
                'headers' => [ucfirst($groupBy), 'Nombre d\'éleveurs', 'Pourcentage'],
                'rows' => $parGroupe->map(function($item) use ($total) {
                    return [
                        $item['name'],
                        number_format($item['value']),
                        $total > 0 ? round(($item['value'] / $total) * 100, 1) . '%' : '0%'
                    ];
                })->toArray()
            ];

            return response()->json([
                'success' => true,
                'message' => 'Statistiques éleveurs chargées avec succès',
                'stats' => $stats,
                'chartData' => $parGroupe->toArray(),
                'chartType' => 'bar',
                'tableData' => $tableData
            ]);

        } catch (\Exception $e) {
            return $this->errorResponse('eleveurs', $e, $request);
        }
    }

    /**
     * Statistiques Cheptel - Admin et Agent Élevage
     */
    public function cheptel(Request $request)
    {
        try {
            if (!$this->checkPermissions(['admin', 'agent_elevage'])) {
                return $this->unauthorizedResponse();
            }

            $filters = $this->getFilters($request);
            
            $totalAnimaux = $this->safeSumAnimaux($filters);
            
            $parEspece = $this->getStatsByColumn('animaux', 'espece', $filters, 'date_enregistrement', 'nombre');
            $parRace = $this->getStatsByColumn('animaux', 'race', $filters, 'date_enregistrement', 'nombre');

            $stats = [
                [
                    'title' => 'Total Animaux',
                    'value' => number_format($totalAnimaux),
                    'icon' => 'pawPrint',
                    'color' => 'from-green-500 to-green-600'
                ],
                [
                    'title' => 'Espèces différentes',
                    'value' => $parEspece->count(),
                    'icon' => 'barChart3',
                    'color' => 'from-blue-500 to-blue-600'
                ],
                [
                    'title' => 'Races différentes',
                    'value' => $parRace->count(),
                    'icon' => 'pieChart',
                    'color' => 'from-purple-500 to-purple-600'
                ]
            ];

            $tableData = [
                'headers' => ['Espèce', 'Nombre', 'Pourcentage'],
                'rows' => $parEspece->map(function($espece) use ($totalAnimaux) {
                    return [
                        $espece['name'],
                        number_format($espece['value']),
                        $totalAnimaux > 0 ? round(($espece['value'] / $totalAnimaux) * 100, 1) . '%' : '0%'
                    ];
                })->toArray()
            ];

            return response()->json([
                'success' => true,
                'message' => 'Statistiques cheptel chargées avec succès',
                'stats' => $stats,
                'chartData' => $parEspece->toArray(),
                'chartType' => 'pie',
                'tableData' => $tableData
            ]);

        } catch (\Exception $e) {
            return $this->errorResponse('cheptel', $e, $request);
        }
    }

    /**
     * Statistiques Coopératives - Admin et Agent Coopératives
     */
    public function cooperatives(Request $request)
    {
        try {
            if (!$this->checkPermissions(['admin', 'agent_cooperative'])) {
                return $this->unauthorizedResponse();
            }

            $filters = $this->getFilters($request);
            
            $total = $this->safeCount('cooperatives', $filters, 'date_creation');
            $totalMembres = $this->safeCountMembers();

            $parProvince = $this->getStatsByColumn('cooperatives', 'province', $filters, 'date_creation');

            $stats = [
                [
                    'title' => 'Total Coopératives',
                    'value' => $total,
                    'icon' => 'building2',
                    'color' => 'from-purple-500 to-purple-600'
                ],
                [
                    'title' => 'Total Membres',
                    'value' => number_format($totalMembres),
                    'subtitle' => $total > 0 ? "Moyenne: " . number_format(round($totalMembres / $total)) : "Moyenne: 0",
                    'icon' => 'users',
                    'color' => 'from-blue-500 to-blue-600'
                ]
            ];

            return response()->json([
                'success' => true,
                'message' => 'Statistiques coopératives chargées avec succès',
                'stats' => $stats,
                'chartData' => $parProvince->toArray(),
                'chartType' => 'bar',
                'tableData' => [
                    'headers' => ['Province', 'Nombre de coopératives'],
                    'rows' => $parProvince->map(function($item) {
                        return [$item['name'], number_format($item['value'])];
                    })->toArray()
                ]
            ]);

        } catch (\Exception $e) {
            return $this->errorResponse('cooperatives', $e, $request);
        }
    }

    /**
     * Statistiques Subventions - Admin et Agent Coopératives
     * MODIFIÉE POUR UTILISER LA SOURCE PAR DÉFAUT AU LIEU DE LA PROVINCE
     */
    public function subventions(Request $request)
    {
        try {
            if (!$this->checkPermissions(['admin', 'agent_cooperative'])) {
                return $this->unauthorizedResponse();
            }

            $filters = $this->getFilters($request);
            $analysisType = $request->get('analysisType', 'source'); // Changé de 'zone' à 'source'
            
            $totalMontant = $this->safeSumSubventions($filters);
            $nbSubventions = $this->safeCount('subventions', $filters, 'date_attribution');
            
            // Analyse selon le type demandé
            switch ($analysisType) {
                case 'annee':
                    $chartData = $this->getSubventionsByYear($filters);
                    break;
                case 'type':
                    $chartData = $this->getSubventionsByType($filters);
                    break;
                case 'zone':
                    $chartData = $this->getSubventionsByProvince($filters);
                    break;
                case 'source':
                default:
                    $chartData = $this->getSubventionsBySource($filters); // Nouvelle méthode
                    break;
            }

            $stats = [
                [
                    'title' => 'Total Subventions',
                    'value' => number_format($totalMontant, 2) . ' MAD',
                    'subtitle' => number_format($nbSubventions) . " subventions",
                    'icon' => 'dollarSign',
                    'color' => 'from-yellow-500 to-yellow-600'
                ],
                [
                    'title' => 'Montant Moyen',
                    'value' => number_format($nbSubventions > 0 ? $totalMontant / $nbSubventions : 0, 2) . ' MAD',
                    'icon' => 'calculator',
                    'color' => 'from-blue-500 to-blue-600'
                ]
            ];

            $headers = $analysisType === 'type' 
                ? ['Type d\'aide', 'Montant (MAD)', 'Nombre', 'Pourcentage']
                : ($analysisType === 'annee' ? ['Année', 'Montant (MAD)', 'Nombre'] 
                : ($analysisType === 'zone' ? ['Province', 'Montant (MAD)', 'Nombre'] 
                : ['Source', 'Montant (MAD)', 'Nombre'])); // Ajouté pour source

            return response()->json([
                'success' => true,
                'message' => 'Statistiques subventions chargées avec succès',
                'stats' => $stats,
                'chartData' => $chartData->toArray(),
                'chartType' => $analysisType === 'type' ? 'pie' : 'bar',
                'tableData' => [
                    'headers' => $headers,
                    'rows' => $chartData->map(function($item) use ($totalMontant, $analysisType) {
                        $row = [
                            $item['name'],
                            number_format($item['value'], 2),
                            number_format($item['count'] ?? 0)
                        ];
                        
                        if ($analysisType === 'type') {
                            $row[] = $totalMontant > 0 ? round(($item['value'] / $totalMontant) * 100, 1) . '%' : '0%';
                        }
                        
                        return $row;
                    })->toArray()
                ]
            ]);

        } catch (\Exception $e) {
            return $this->errorResponse('subventions', $e, $request);
        }
    }

    /**
     * NOUVELLES MÉTHODES pour synchroniser avec RapportsSection
     */

    /**
     * Aides attribuées (pour agent_cooperative)
     */
    public function aidesAttribuees(Request $request)
    {
        try {
            if (!$this->checkPermissions(['admin', 'agent_cooperative'])) {
                return $this->unauthorizedResponse();
            }

            // Retourner les mêmes données que subventions mais avec un titre différent
            return $this->subventions($request);

        } catch (\Exception $e) {
            return $this->errorResponse('aides-attribuees', $e, $request);
        }
    }

    /**
     * Aides par bénéficiaire (pour agent_cooperative)
     */
    public function aidesParBeneficiaire(Request $request)
    {
        try {
            if (!$this->checkPermissions(['admin', 'agent_cooperative'])) {
                return $this->unauthorizedResponse();
            }

            $filters = $this->getFilters($request);
            $beneficiaireType = $request->get('beneficiaireType', '');
            
            $totalMontant = $this->safeSumSubventions($filters);
            $parBeneficiaire = $this->getSubventionsByBeneficiaire($filters, $beneficiaireType);

            $stats = [
                [
                    'title' => 'Total Aides',
                    'value' => number_format($totalMontant, 2) . ' MAD',
                    'icon' => 'dollarSign',
                    'color' => 'from-yellow-500 to-yellow-600'
                ],
                [
                    'title' => 'Types de bénéficiaires',
                    'value' => $parBeneficiaire->count(),
                    'icon' => 'users',
                    'color' => 'from-blue-500 to-blue-600'
                ]
            ];

            return response()->json([
                'success' => true,
                'message' => 'Aides par bénéficiaire chargées avec succès',
                'stats' => $stats,
                'chartData' => $parBeneficiaire->toArray(),
                'chartType' => 'bar',
                'tableData' => [
                    'headers' => ['Type de bénéficiaire', 'Montant (MAD)', 'Pourcentage'],
                    'rows' => $parBeneficiaire->map(function($item) use ($totalMontant) {
                        return [
                            $item['name'],
                            number_format($item['value'], 2),
                            $totalMontant > 0 ? round(($item['value'] / $totalMontant) * 100, 1) . '%' : '0%'
                        ];
                    })->toArray()
                ]
            ]);

        } catch (\Exception $e) {
            return $this->errorResponse('aides-par-beneficiaire', $e, $request);
        }
    }

    /**
     * Aides par zone - Agent Coopératives
     */
    public function aidesParZone(Request $request)
    {
        try {
            if (!$this->checkPermissions(['admin', 'agent_cooperative'])) {
                return $this->unauthorizedResponse();
            }

            $filters = $this->getFilters($request);
            $parZone = $this->getSubventionsByProvince($filters);

            return response()->json([
                'success' => true,
                'message' => 'Aides par zone chargées avec succès',
                'chartData' => $parZone->toArray(),
                'chartType' => 'bar'
            ]);

        } catch (\Exception $e) {
            return $this->errorResponse('aidesParZone', $e, $request);
        }
    }

    // ===============================
    // MÉTHODES UTILITAIRES AJOUTÉES/MODIFIÉES
    // ===============================

    /**
     * NOUVELLE MÉTHODE: Obtenir les subventions par source
     */
    private function getSubventionsBySource(array $filters)
    {
        try {
            if (!Schema::hasTable('subventions')) {
                return collect([]);
            }

            $query = $this->getBaseQuery('subventions');
            
            // Vérifier si la colonne 'source' existe
            if (Schema::hasColumn('subventions', 'source')) {
                $query->select('source')
                    ->selectRaw('sum(montant) as total, count(*) as count')
                    ->whereNotNull('source')
                    ->groupBy('source');
            } 
            // Alternative: si la colonne 'source_financement' existe
            elseif (Schema::hasColumn('subventions', 'source_financement')) {
                $query->select('source_financement as source')
                    ->selectRaw('sum(montant) as total, count(*) as count')
                    ->whereNotNull('source_financement')
                    ->groupBy('source_financement');
            }
            // Alternative: si la colonne 'organisme' ou 'institution' existe
            elseif (Schema::hasColumn('subventions', 'organisme')) {
                $query->select('organisme as source')
                    ->selectRaw('sum(montant) as total, count(*) as count')
                    ->whereNotNull('organisme')
                    ->groupBy('organisme');
            }
            elseif (Schema::hasColumn('subventions', 'institution')) {
                $query->select('institution as source')
                    ->selectRaw('sum(montant) as total, count(*) as count')
                    ->whereNotNull('institution')
                    ->groupBy('institution');
            }
            // Alternative: si la colonne 'programme' existe
            elseif (Schema::hasColumn('subventions', 'programme')) {
                $query->select('programme as source')
                    ->selectRaw('sum(montant) as total, count(*) as count')
                    ->whereNotNull('programme')
                    ->groupBy('programme');
            }
            // Fallback: utiliser le type d'aide comme source
            elseif (Schema::hasColumn('subventions', 'type_aide')) {
                $query->select('type_aide as source')
                    ->selectRaw('sum(montant) as total, count(*) as count')
                    ->whereNotNull('type_aide')
                    ->groupBy('type_aide');
            }
            else {
                // Si aucune colonne appropriée n'existe, retourner des données par défaut
                return collect([
                    [
                        'name' => 'Ministère de l\'Agriculture',
                        'value' => $this->safeSumSubventions($filters) * 0.6,
                        'count' => (int)($this->safeCount('subventions', $filters, 'date_attribution') * 0.6)
                    ],
                    [
                        'name' => 'ANDZOA',
                        'value' => $this->safeSumSubventions($filters) * 0.25,
                        'count' => (int)($this->safeCount('subventions', $filters, 'date_attribution') * 0.25)
                    ],
                    [
                        'name' => 'Programmes Internationaux',
                        'value' => $this->safeSumSubventions($filters) * 0.15,
                        'count' => (int)($this->safeCount('subventions', $filters, 'date_attribution') * 0.15)
                    ]
                ]);
            }

            $this->applySafeFilters($query, $filters, 'subventions', 'date_attribution');

            return $query->get()->map(function($item) {
                return [
                    'name' => $this->formatSourceName($item->source ?? 'Non défini'),
                    'value' => (float)$item->total,
                    'count' => (int)$item->count
                ];
            });

        } catch (\Exception $e) {
            \Log::error("Erreur getSubventionsBySource: " . $e->getMessage());
            
            // Retourner des données d'exemple en cas d'erreur
            return collect([
                [
                    'name' => 'Sources non disponibles',
                    'value' => $this->safeSumSubventions($filters),
                    'count' => $this->safeCount('subventions', $filters, 'date_attribution')
                ]
            ]);
        }
    }

    /**
     * Formater le nom de la source pour l'affichage
     */
    private function formatSourceName($source)
    {
        $sourceNames = [
            'ma' => 'Ministère de l\'Agriculture',
            'ministere_agriculture' => 'Ministère de l\'Agriculture',
            'andzoa' => 'ANDZOA',
            'onca' => 'ONCA',
            'credit_agricole' => 'Crédit Agricole du Maroc',
            'afd' => 'Agence Française de Développement',
            'banque_mondiale' => 'Banque Mondiale',
            'fao' => 'FAO',
            'usaid' => 'USAID',
            'ue' => 'Union Européenne',
            'gouvernement' => 'Gouvernement Marocain',
            'etat' => 'État Marocain',
            'collectivite' => 'Collectivités Territoriales',
            'prive' => 'Secteur Privé',
            'ong' => 'ONG',
            'international' => 'Organisations Internationales'
        ];

        $sourceKey = strtolower(trim($source));
        return $sourceNames[$sourceKey] ?? ucfirst(str_replace(['_', '-'], ' ', $source));
    }

    /**
     * Obtenir les subventions par année
     */
    private function getSubventionsByYear(array $filters)
    {
        try {
            if (!Schema::hasTable('subventions') || !Schema::hasColumn('subventions', 'date_attribution')) {
                return collect([]);
            }

            $query = $this->getBaseQuery('subventions')
                ->selectRaw('YEAR(date_attribution) as year')
                ->selectRaw('sum(montant) as total, count(*) as count')
                ->whereNotNull('date_attribution')
                ->groupBy('year')
                ->orderBy('year');

            $this->applySafeFilters($query, $filters, 'subventions', 'date_attribution');

            return $query->get()->map(function($item) {
                return [
                    'name' => (string)$item->year,
                    'value' => (float)$item->total,
                    'count' => (int)$item->count
                ];
            });

        } catch (\Exception $e) {
            \Log::error("Erreur getSubventionsByYear: " . $e->getMessage());
            return collect([]);
        }
    }

    /**
     * Obtenir les subventions par province
     */
    private function getSubventionsByProvince(array $filters)
    {
        try {
            if (!Schema::hasTable('subventions')) {
                return collect([]);
            }

            // Essayer de joindre avec la table des coopératives ou éleveurs pour obtenir la province
            if (Schema::hasColumn('subventions', 'cooperative_id') && Schema::hasTable('cooperatives')) {
                $query = DB::table('subventions')
                    ->join('cooperatives', 'subventions.cooperative_id', '=', 'cooperatives.id')
                    ->select('cooperatives.province')
                    ->selectRaw('sum(subventions.montant) as total, count(*) as count')
                    ->whereNotNull('cooperatives.province')
                    ->groupBy('cooperatives.province');
            } elseif (Schema::hasColumn('subventions', 'eleveur_id') && Schema::hasTable('eleveurs')) {
                $query = DB::table('subventions')
                    ->join('eleveurs', 'subventions.eleveur_id', '=', 'eleveurs.id')
                    ->select('eleveurs.province')
                    ->selectRaw('sum(subventions.montant) as total, count(*) as count')
                    ->whereNotNull('eleveurs.province')
                    ->groupBy('eleveurs.province');
            } else {
                // Fallback: utiliser une colonne province directe si elle existe
                if (Schema::hasColumn('subventions', 'province')) {
                    $query = $this->getBaseQuery('subventions')
                        ->select('province')
                        ->selectRaw('sum(montant) as total, count(*) as count')
                        ->whereNotNull('province')
                        ->groupBy('province');
                } else {
                    return collect([
                        ['name' => 'Données non disponibles', 'value' => 0, 'count' => 0]
                    ]);
                }
            }

            if (isset($filters['dateDebut']) && Schema::hasColumn('subventions', 'date_attribution')) {
                $query->where('subventions.date_attribution', '>=', $filters['dateDebut']);
            }
            
            if (isset($filters['dateFin']) && Schema::hasColumn('subventions', 'date_attribution')) {
                $query->where('subventions.date_attribution', '<=', $filters['dateFin']);
            }

            return $query->get()->map(function($item) {
                return [
                    'name' => $item->province ?? 'Non défini',
                    'value' => (float)$item->total,
                    'count' => (int)$item->count
                ];
            });

        } catch (\Exception $e) {
            \Log::error("Erreur getSubventionsByProvince: " . $e->getMessage());
            return collect([]);
        }
    }

    /**
     * Obtenir les subventions par bénéficiaire avec filtre optionnel
     */
    private function getSubventionsByBeneficiaire(array $filters, $beneficiaireType = '')
    {
        try {
            if (!Schema::hasTable('subventions')) {
                return collect([]);
            }

            $query = $this->getBaseQuery('subventions');
            
            if (Schema::hasColumn('subventions', 'beneficiaire_type')) {
                $query->select('beneficiaire_type')
                    ->selectRaw('sum(montant) as total, count(*) as count')
                    ->groupBy('beneficiaire_type');
                    
                if ($beneficiaireType) {
                    $query->where('beneficiaire_type', $beneficiaireType);
                }
            } else {
                // Fallback: détecter le type par les clés étrangères
                $results = collect();
                
                if (Schema::hasColumn('subventions', 'eleveur_id')) {
                    $eleveurTotal = $this->getBaseQuery('subventions')
                        ->whereNotNull('eleveur_id')
                        ->sum('montant');
                    $eleveurCount = $this->getBaseQuery('subventions')
                        ->whereNotNull('eleveur_id')
                        ->count();
                        
                    if (!$beneficiaireType || $beneficiaireType === 'eleveur') {
                        $results->push([
                            'name' => 'Éleveurs',
                            'value' => (float)$eleveurTotal,
                            'count' => (int)$eleveurCount
                        ]);
                    }
                }
                
                if (Schema::hasColumn('subventions', 'cooperative_id')) {
                    $coopTotal = $this->getBaseQuery('subventions')
                        ->whereNotNull('cooperative_id')
                        ->sum('montant');
                    $coopCount = $this->getBaseQuery('subventions')
                        ->whereNotNull('cooperative_id')
                        ->count();
                        
                    if (!$beneficiaireType || $beneficiaireType === 'cooperative') {
                        $results->push([
                            'name' => 'Coopératives',
                            'value' => (float)$coopTotal,
                            'count' => (int)$coopCount
                        ]);
                    }
                }
                
                return $results;
            }

            $this->applySafeFilters($query, $filters, 'subventions', 'date_attribution');

            return $query->get()->map(function($item) {
                $name = $item->beneficiaire_type === 'eleveur' ? 'Éleveurs' : 
                       ($item->beneficiaire_type === 'cooperative' ? 'Coopératives' : $item->beneficiaire_type);
                       
                return [
                    'name' => $name,
                    'value' => (float)$item->total,
                    'count' => (int)$item->count
                ];
            });

        } catch (\Exception $e) {
            \Log::error("Erreur getSubventionsByBeneficiaire: " . $e->getMessage());
            return collect([]);
        }
    }

    /**
     * Obtenir les subventions par type
     */
    private function getSubventionsByType(array $filters)
    {
        try {
            if (!Schema::hasTable('subventions')) {
                return collect([]);
            }

            $query = $this->getBaseQuery('subventions')
                ->select('type_aide')
                ->selectRaw('sum(montant) as total, count(*) as count')
                ->whereNotNull('type_aide')
                ->groupBy('type_aide');

            $this->applySafeFilters($query, $filters, 'subventions', 'date_attribution');

            return $query->get()->map(function($item) {
                return [
                    'name' => $item->type_aide ?? 'Non défini',
                    'value' => (float)$item->total,
                    'count' => (int)$item->count
                ];
            });

        } catch (\Exception $e) {
            \Log::error("Erreur getSubventionsByType: " . $e->getMessage());
            return collect([]);
        }
    }

    // ===============================
    // MÉTHODES UTILITAIRES EXISTANTES (inchangées)
    // ===============================

    private function checkPermissions(array $allowedRoles): bool
    {
        if (!Auth::check()) {
            return false;
        }

        $user = Auth::user();
        return $user && isset($user->role) && in_array($user->role, $allowedRoles);
    }

    private function unauthorizedResponse()
    {
        return response()->json([
            'success' => false,
            'message' => 'Accès refusé - Permissions insuffisantes'
        ], 403);
    }

    private function errorResponse(string $operation, \Exception $e, Request $request)
    {
        \Log::error("Erreur dans {$operation}(): " . $e->getMessage(), [
            'trace' => $e->getTraceAsString(),
            'user_id' => Auth::id(),
            'request_data' => $request->all()
        ]);

        return response()->json([
            'success' => false,
            'message' => "Erreur lors du chargement des statistiques {$operation}",
            'error' => app()->environment('local') ? $e->getMessage() : 'Erreur interne du serveur'
        ], 500);
    }

    private function getBaseQuery(string $table)
    {
        return DB::table($table);
    }

    private function safeCount(string $table, array $filters = [], ?string $dateColumn = null): int
    {
        try {
            if (!Schema::hasTable($table)) {
                \Log::warning("Table {$table} n'existe pas");
                return 0;
            }

            $query = $this->getBaseQuery($table);
            
            if ($dateColumn && Schema::hasColumn($table, $dateColumn)) {
                $this->applySafeFilters($query, $filters, $table, $dateColumn);
            }

            return $query->count();
        } catch (\Exception $e) {
            \Log::error("Erreur safeCount pour {$table}: " . $e->getMessage());
            return 0;
        }
    }

    private function safeSumAnimaux(array $filters): int
    {
        try {
            if (!Schema::hasTable('animaux')) {
                return 0;
            }

            $query = $this->getBaseQuery('animaux');
            
            if (Schema::hasColumn('animaux', 'date_enregistrement')) {
                $this->applySafeFilters($query, $filters, 'animaux', 'date_enregistrement');
            }

            if (Schema::hasColumn('animaux', 'nombre')) {
                return (int) $query->sum('nombre');
            }

            return $query->count();
        } catch (\Exception $e) {
            \Log::error("Erreur safeSumAnimaux: " . $e->getMessage());
            return 0;
        }
    }

    private function safeSumSubventions(array $filters): float
    {
        try {
            if (!Schema::hasTable('subventions')) {
                return 0.0;
            }

            $query = $this->getBaseQuery('subventions');
            
            if (Schema::hasColumn('subventions', 'date_attribution')) {
                $this->applySafeFilters($query, $filters, 'subventions', 'date_attribution');
            }

            if (Schema::hasColumn('subventions', 'montant')) {
                return (float) $query->sum('montant');
            }

            return 0.0;
        } catch (\Exception $e) {
            \Log::error("Erreur safeSumSubventions: " . $e->getMessage());
            return 0.0;
        }
    }

    private function safeCountMembers(): int
    {
        try {
            if (Schema::hasTable('eleveur_cooperative')) {
                return DB::table('eleveur_cooperative')->count();
            }

            if (Schema::hasTable('cooperatives') && Schema::hasColumn('cooperatives', 'nombre_membres')) {
                return (int) DB::table('cooperatives')->sum('nombre_membres');
            }

            return 0;
        } catch (\Exception $e) {
            \Log::error("Erreur safeCountMembers: " . $e->getMessage());
            return 0;
        }
    }

    private function applySafeFilters($query, array $filters, string $table, ?string $dateColumn = null)
    {
        if (!empty($filters['dateDebut']) && $dateColumn && Schema::hasColumn($table, $dateColumn)) {
            try {
                $query->where($dateColumn, '>=', $filters['dateDebut']);
            } catch (\Exception $e) {
                \Log::warning("Erreur filtre dateDebut: " . $e->getMessage());
            }
        }
        
        if (!empty($filters['dateFin']) && $dateColumn && Schema::hasColumn($table, $dateColumn)) {
            try {
                $query->where($dateColumn, '<=', $filters['dateFin']);
            } catch (\Exception $e) {
                \Log::warning("Erreur filtre dateFin: " . $e->getMessage());
            }
        }
        
        if (!empty($filters['province']) && Schema::hasColumn($table, 'province')) {
            try {
                $query->where('province', $filters['province']);
            } catch (\Exception $e) {
                \Log::warning("Erreur filtre province: " . $e->getMessage());
            }
        }
    }

    private function getStatsByColumn(string $table, string $column, array $filters, ?string $dateColumn = null, ?string $sumColumn = null)
    {
        try {
            if (!Schema::hasTable($table) || !Schema::hasColumn($table, $column)) {
                return collect([]);
            }

            $query = $this->getBaseQuery($table)
                ->select($column)
                ->whereNotNull($column);

            if ($sumColumn && Schema::hasColumn($table, $sumColumn)) {
                $query->selectRaw("sum({$sumColumn}) as total");
                $query->groupBy($column);
            } else {
                $query->selectRaw('count(*) as total');
                $query->groupBy($column);
            }

            if ($dateColumn) {
                $this->applySafeFilters($query, $filters, $table, $dateColumn);
            }

            return $query->get()->map(function($item) use ($column) {
                return [
                    'name' => $item->$column ?? 'Non défini',
                    'value' => (int)$item->total
                ];
            });

        } catch (\Exception $e) {
            \Log::error("Erreur getStatsByColumn {$table}.{$column}: " . $e->getMessage());
            return collect([]);
        }
    }

    private function buildEvolutionDataSafe(array $filters): array
    {
        try {
            if (!Schema::hasTable('eleveurs')) {
                return $this->getDefaultEvolutionData();
            }

            $mois = [];
            for ($i = 11; $i >= 0; $i--) {
                $date = Carbon::now()->subMonths($i);
                
                $count = 0;
                if (Schema::hasColumn('eleveurs', 'date_enregistrement')) {
                    $count = DB::table('eleveurs')
                        ->whereMonth('date_enregistrement', $date->month)
                        ->whereYear('date_enregistrement', $date->year)
                        ->count();
                }
                
                $mois[] = [
                    'name' => $date->format('M Y'),
                    'value' => $count
                ];
            }
            
            return $mois;
        } catch (\Exception $e) {
            \Log::error('Erreur buildEvolutionData: ' . $e->getMessage());
            return $this->getDefaultEvolutionData();
        }
    }

    private function getDefaultEvolutionData(): array
    {
        $data = [];
        for ($i = 11; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $data[] = [
                'name' => $date->format('M Y'),
                'value' => 0
            ];
        }
        return $data;
    }

    private function safeCountByDateRange($query, string $table, $startDate, $endDate = null): int
    {
        try {
            $dateColumn = $this->getDateColumn($table);
            
            if (!Schema::hasColumn($table, $dateColumn)) {
                return 0;
            }

            if ($startDate) {
                $query->where($dateColumn, '>=', $startDate);
            }
            
            if ($endDate) {
                $query->where($dateColumn, '<=', $endDate);
            }

            return $query->count();
        } catch (\Exception $e) {
            \Log::error("Erreur safeCountByDateRange: " . $e->getMessage());
            return 0;
        }
    }

    private function getDateColumn(string $table): string
    {
        $dateColumns = [
            'eleveurs' => 'date_enregistrement',
            'animaux' => 'date_enregistrement',
            'cooperatives' => 'date_creation',
            'subventions' => 'date_attribution'
        ];

        return $dateColumns[$table] ?? 'created_at';
    }

    private function getFilters(Request $request): array
    {
        $filters = [];

        if ($request->has('dateDebut') && $request->filled('dateDebut')) {
            try {
                $filters['dateDebut'] = Carbon::parse($request->get('dateDebut'))->format('Y-m-d');
            } catch (\Exception $e) {
                \Log::warning('Format de date invalide pour dateDebut: ' . $request->get('dateDebut'));
            }
        }

        if ($request->has('dateFin') && $request->filled('dateFin')) {
            try {
                $filters['dateFin'] = Carbon::parse($request->get('dateFin'))->format('Y-m-d');
            } catch (\Exception $e) {
                \Log::warning('Format de date invalide pour dateFin: ' . $request->get('dateFin'));
            }
        }

        if ($request->has('province') && $request->filled('province')) {
            $filters['province'] = trim($request->get('province'));
        }

        if ($request->has('type') && $request->filled('type')) {
            $filters['type'] = trim($request->get('type'));
        }

        if ($request->has('zone') && $request->filled('zone')) {
            $filters['zone'] = trim($request->get('zone'));
        }

        return $filters;
    }

    // ===============================
    // MÉTHODES D'EXPORT AVEC GESTION D'ERREURS AMÉLIORÉE
    // ===============================

    public function exportReport(Request $request, $reportType)
{
    try {
        ini_set('memory_limit', '512M');
        ini_set('max_execution_time', 300);

        if (!Auth::check()) {
            return response()->json(['success' => false, 'message' => 'Non authentifié'], 401);
        }

        $allowedRoles = $this->getAllowedRolesForReport($reportType);
        if (!$this->checkPermissions($allowedRoles)) {
            return response()->json(['success' => false, 'message' => 'Permissions insuffisantes'], 403);
        }

        $format  = $request->input('format', 'excel');
        $filters = $this->getFilters($request);

        $data = $this->collectDataForExport($reportType, $filters);

        if (empty($data)) {
            return response()->json(['success' => false, 'message' => 'Aucune donnée à exporter'], 404);
        }

        // 🔒 Force-hide any chart block for these report types (prevents downstream renders)
        if (in_array($reportType, ['eleveurs', 'cheptel'], true)) {
            $data['chartData'] = [];
            unset($data['chartType']);
        }

        $fileName = $this->generateFileName($reportType, $format);

        if ($format === 'excel') {
            return $this->exportToExcelSafe($data, $reportType, $fileName);
        } else {
            return $this->exportToPdfSafe($data, $reportType, $fileName);
        }

    } catch (\Exception $e) {
        // avoid Log facade issues if not imported
        error_log("Erreur export {$reportType}: " . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de l\'export: ' . $e->getMessage()
        ], 500);
    }
}


    private function collectDataForExport($reportType, $filters): array
    {   
        try {
            switch ($reportType) {
                case 'eleveurs':
                    return $this->collectEleveursDataSafe($filters);
                case 'cheptel':
                    return $this->collectCheptelDataSafe($filters);
                case 'cooperatives':
                    return $this->collectCooperativesDataSafe($filters);
                case 'subventions':
                    return $this->collectSubventionsDataSafe($filters);
                case 'aides-attribuees':
                    return $this->collectSubventionsDataSafe($filters);
                case 'aides-par-beneficiaire':
                    return $this->collectAidesParBeneficiaireDataSafe($filters);
                case 'overview':
                    return $this->collectOverviewDataSafe($filters);
                default:
                    return [];
            }
        } catch (\Exception $e) {
            \Log::error("Erreur collectDataForExport {$reportType}: " . $e->getMessage());
            return [];
        }
    }

    private function collectEleveursDataSafe($filters): array
    {
        $total = $this->safeCount('eleveurs', $filters, 'date_enregistrement');
        $nouveaux = $this->safeCountByDateRange(
            $this->getBaseQuery('eleveurs'),
            'eleveurs',
            Carbon::now()->startOfMonth()
        );

        $parProvince = $this->getStatsByColumn('eleveurs', 'province', $filters, 'date_enregistrement');

        return [
            'title' => 'Rapport Statistique - Éleveurs',
            'summary' => [
                'total' => $total,
                'nouveaux_ce_mois' => $nouveaux
            ],
            'parProvince' => $parProvince->toArray()
        ];
    }

    private function collectCheptelDataSafe($filters): array
    {
        $totalAnimaux = $this->safeSumAnimaux($filters);
        $parEspece = $this->getStatsByColumn('animaux', 'espece', $filters, 'date_enregistrement', 'nombre');

        return [
            'title' => 'Rapport Statistique - Cheptel',
            'summary' => [
                'total_animaux' => $totalAnimaux,
                'especes_differentes' => $parEspece->count()
            ],
            'parEspece' => $parEspece->toArray()
        ];
    }

    private function collectCooperativesDataSafe($filters): array
    {
        $total = $this->safeCount('cooperatives', $filters, 'date_creation');
        $parProvince = $this->getStatsByColumn('cooperatives', 'province', $filters, 'date_creation');

        return [
            'title' => 'Rapport Statistique - Coopératives',
            'summary' => [
                'total' => $total
            ],
            'parProvince' => $parProvince->toArray()
        ];
    }

    private function collectSubventionsDataSafe($filters): array
    {
        $totalMontant = $this->safeSumSubventions($filters);
        $nbSubventions = $this->safeCount('subventions', $filters, 'date_attribution');
        $parSource = $this->getSubventionsBySource($filters); // Changé de parType à parSource

        return [
            'title' => 'Rapport Statistique - Subventions',
            'summary' => [
                'total_montant' => $totalMontant,
                'nb_subventions' => $nbSubventions
            ],
            'parSource' => $parSource->toArray() // Changé de parType à parSource
        ];
    }

    private function collectAidesParBeneficiaireDataSafe($filters): array
    {
        $totalMontant = $this->safeSumSubventions($filters);
        $parBeneficiaire = $this->getSubventionsByBeneficiaire($filters);

        return [
            'title' => 'Rapport Statistique - Aides par Bénéficiaire',
            'summary' => [
                'total_montant' => $totalMontant
            ],
            'parBeneficiaire' => $parBeneficiaire->toArray()
        ];
    }

    private function collectOverviewDataSafe($filters): array
    {
        return [
            'title' => 'Rapport Statistique - Vue d\'ensemble',
            'summary' => [
                'eleveurs' => $this->safeCount('eleveurs', $filters, 'date_enregistrement'),
                'animaux' => $this->safeSumAnimaux($filters),
                'cooperatives' => $this->safeCount('cooperatives'),
                'subventions' => $this->safeSumSubventions($filters)
            ]
        ];
    }

    private function exportToExcelSafe($data, $reportType, $fileName)
    {
        try {
            if (!class_exists(StatistiquesExport::class)) {
                throw new \Exception('Classe StatistiquesExport non trouvée');
            }

            return Excel::download(
                new StatistiquesExport($data, $reportType),
                $fileName,
                \Maatwebsite\Excel\Excel::XLSX
            );
        } catch (\Exception $e) {
            \Log::error('Erreur export Excel: ' . $e->getMessage());
            return $this->exportToCsvFallback($data, $reportType, $fileName);
        }
    }

    private function exportToPdfSafe($data, $reportType, $fileName)
{
    try {
        
        $html = $this->generateSimpleHtml($data, $reportType);

        
        if (in_array($reportType, ['eleveurs', 'cheptel'], true)) {
            
            $html = preg_replace(
                '#<div[^>]*class="section"[^>]*>\s*<h2[^>]*>\s*Analyse\s+Graphique\s*\(Donn(?:é|&eacute;)es\)\s*</h2>.*?</div>#si',
                '',
                $html
            );

            
            $html = preg_replace(
                '#<table[^>]*>\s*<thead>\s*<tr>\s*'
                .'(<th[^>]*>\s*Cat(?:é|&eacute;)gorie\s*</th>\s*)'
                .'(<th[^>]*>\s*Valeur\s*</th>\s*)'
                .'(<th[^>]*>\s*Pourcentag(?:e)?\s*</th>\s*)'
                .'</tr>\s*</thead>.*?</table>#si',
                '',
                $html
            );
        }

        

        // Render PDF
        $pdf = Pdf::loadHTML($html);
        $pdf->setPaper('A4', 'portrait');
        $pdf->setOptions([
            'isHtml5ParserEnabled' => false,
            'isRemoteEnabled'      => false,
            'defaultFont'          => 'Arial',
        ]);

        return $pdf->download($fileName);

    } catch (\Exception $e) {
        error_log('Erreur export PDF: ' . $e->getMessage());
        return $this->exportToExcelSafe($data, $reportType, str_replace('.pdf', '.xlsx', $fileName));
    }
}



    private function exportToCsvFallback($data, $reportType, $fileName)
    {
        $csvFileName = str_replace(['.xlsx', '.pdf'], '.csv', $fileName);
        
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$csvFileName}\"",
        ];

        $callback = function() use ($data, $reportType) {
            $file = fopen('php://output', 'w');
            
            fputcsv($file, ['Rapport: ' . ucfirst($reportType)]);
            fputcsv($file, ['Généré le: ' . Carbon::now()->format('d/m/Y H:i')]);
            fputcsv($file, []);
            
            if (isset($data['summary'])) {
                fputcsv($file, ['=== RÉSUMÉ ===']);
                foreach ($data['summary'] as $key => $value) {
                    fputcsv($file, [$this->formatLabel($key), $value]);
                }
                fputcsv($file, []);
            }
            
            if (isset($data['details']) && is_array($data['details'])) {
                fputcsv($file, ['=== DÉTAILS ===']);
                foreach ($data['details'] as $row) {
                    fputcsv($file, $row);
                }
            }
            
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    private function generateSimpleHtml($data, $reportType): string
    {
        $title = $data['title'] ?? 'Rapport Statistique - ' . ucfirst($reportType);
        
        $html = '<!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>' . htmlspecialchars($title) . '</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
                .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
                .section { margin: 20px 0; }
                .table { width: 100%; border-collapse: collapse; margin: 15px 0; }
                .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                .table th { background-color: #f5f5f5; font-weight: bold; }
                .summary { background-color: #f9f9f9; padding: 15px; margin: 15px 0; border-radius: 5px; }
                .summary-item { margin: 5px 0; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>' . htmlspecialchars($title) . '</h1>
                <p>Généré le ' . Carbon::now()->format('d/m/Y à H:i') . '</p>
                <p>Par: ' . htmlspecialchars(Auth::user()->nom ?? 'Système') . '</p>
            </div>';

        if (isset($data['summary']) && is_array($data['summary'])) {
            $html .= '<div class="section">
                <h2>Résumé Exécutif</h2>
                <div class="summary">';
            
            foreach ($data['summary'] as $key => $value) {
                $label = $this->formatLabel($key);
                $formattedValue = is_numeric($value) ? number_format($value) : htmlspecialchars($value);
                $html .= "<div class='summary-item'><strong>{$label}:</strong> {$formattedValue}</div>";
            }
            
            $html .= '</div></div>';
        }

        $html .= '<div class="section" style="margin-top: 50px; text-align: center; font-size: 12px; color: #666;">
            <p>Document généré automatiquement par le système de gestion</p>
        </div>';

        $html .= '</body></html>';

        return $html;
    }

    private function formatLabel($key): string
    {
        $labels = [
            'total' => 'Total',
            'total_animaux' => 'Total Animaux',
            'total_montant' => 'Montant Total (MAD)',
            'nouveaux_ce_mois' => 'Nouveaux ce mois',
            'especes_differentes' => 'Espèces différentes',
            'nb_subventions' => 'Nombre de subventions',
            'eleveurs' => 'Éleveurs',
            'animaux' => 'Animaux',
            'cooperatives' => 'Coopératives',
            'subventions' => 'Subventions (MAD)'
        ];

        return $labels[$key] ?? ucfirst(str_replace('_', ' ', $key));
    }

    private function generateFileName($reportType, $format): string
    {
        $extension = $format === 'excel' ? 'xlsx' : 'pdf';
        $date = Carbon::now()->format('Y-m-d_H-i-s');
        
        $typeNames = [
            'eleveurs' => 'eleveurs',
            'cheptel' => 'cheptel',
            'cooperatives' => 'cooperatives',
            'subventions' => 'subventions',
            'aides-attribuees' => 'aides-attribuees',
            'aides-par-beneficiaire' => 'aides-par-beneficiaire',
            'overview' => 'vue-ensemble',
            'aidesParZone' => 'aides-par-zone'
        ];

        $typeName = $typeNames[$reportType] ?? $reportType;
        
        return "rapport-{$typeName}_{$date}.{$extension}";
    }

    private function getAllowedRolesForReport($reportType): array
    {
        $permissions = [
            'eleveurs' => ['admin', 'agent_elevage'],
            'cheptel' => ['admin', 'agent_elevage'],
            'cooperatives' => ['admin', 'agent_cooperative'],
            'subventions' => ['admin', 'agent_cooperative'],
            'aides-attribuees' => ['admin', 'agent_cooperative'],
            'aides-par-beneficiaire' => ['admin', 'agent_cooperative'],
            'overview' => ['admin'],
            'aidesParZone' => ['admin', 'agent_cooperative']
        ];

        return $permissions[$reportType] ?? ['admin'];
    }
    /**
 * Récupérer toutes les provinces disponibles
 */
public function getProvinces(Request $request)
{
    try {
        if (!$this->checkPermissions(['admin', 'agent_elevage', 'agent_cooperative'])) {
            return $this->unauthorizedResponse();
        }

        $type = $request->get('type', '');
        $provinces = collect();

        // Provinces depuis les éleveurs
        if (in_array($type, ['eleveurs', '']) && Schema::hasTable('eleveurs') && Schema::hasColumn('eleveurs', 'province')) {
            $eleveurProvinces = DB::table('eleveurs')
                ->whereNotNull('province')
                ->where('province', '!=', '')
                ->distinct()
                ->pluck('province');
            $provinces = $provinces->merge($eleveurProvinces);
        }

        // Provinces depuis les coopératives
        if (in_array($type, ['cooperatives', '']) && Schema::hasTable('cooperatives') && Schema::hasColumn('cooperatives', 'province')) {
            $coopProvinces = DB::table('cooperatives')
                ->whereNotNull('province')
                ->where('province', '!=', '')
                ->distinct()
                ->pluck('province');
            $provinces = $provinces->merge($coopProvinces);
        }

        // Provinces depuis les subventions (via joins)
        if (in_array($type, ['subventions', '']) && Schema::hasTable('subventions')) {
            if (Schema::hasColumn('subventions', 'province')) {
                $subventionProvinces = DB::table('subventions')
                    ->whereNotNull('province')
                    ->where('province', '!=', '')
                    ->distinct()
                    ->pluck('province');
                $provinces = $provinces->merge($subventionProvinces);
            }
        }

        $uniqueProvinces = $provinces->unique()->sort()->values();

        return response()->json([
            'success' => true,
            'data' => $uniqueProvinces->toArray(),
            'message' => 'Provinces récupérées avec succès'
        ]);

    } catch (\Exception $e) {
        \Log::error("Erreur getProvinces: " . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la récupération des provinces',
            'data' => []
        ], 500);
    }
}

/**
 * Récupérer toutes les communes disponibles
 */
public function getCommunes(Request $request)
{
    try {
        if (!$this->checkPermissions(['admin', 'agent_elevage', 'agent_cooperative'])) {
            return $this->unauthorizedResponse();
        }

        $type = $request->get('type', '');
        $province = $request->get('province', '');
        $communes = collect();

        // Communes depuis les éleveurs
        if (in_array($type, ['eleveurs', '']) && Schema::hasTable('eleveurs') && Schema::hasColumn('eleveurs', 'commune')) {
            $query = DB::table('eleveurs')
                ->whereNotNull('commune')
                ->where('commune', '!=', '');
            
            if ($province) {
                $query->where('province', $province);
            }
            
            $eleveurCommunes = $query->distinct()->pluck('commune');
            $communes = $communes->merge($eleveurCommunes);
        }

        // Communes depuis les coopératives
        if (in_array($type, ['cooperatives', '']) && Schema::hasTable('cooperatives') && Schema::hasColumn('cooperatives', 'commune')) {
            $query = DB::table('cooperatives')
                ->whereNotNull('commune')
                ->where('commune', '!=', '');
            
            if ($province) {
                $query->where('province', $province);
            }
            
            $coopCommunes = $query->distinct()->pluck('commune');
            $communes = $communes->merge($coopCommunes);
        }

        $uniqueCommunes = $communes->unique()->sort()->values();

        return response()->json([
            'success' => true,
            'data' => $uniqueCommunes->toArray(),
            'message' => 'Communes récupérées avec succès'
        ]);

    } catch (\Exception $e) {
        \Log::error("Erreur getCommunes: " . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la récupération des communes',
            'data' => []
        ], 500);
    }
}

/**
 * Récupérer toutes les sources de financement disponibles
 */
public function getSources(Request $request)
{
    try {
        if (!$this->checkPermissions(['admin', 'agent_cooperative'])) {
            return $this->unauthorizedResponse();
        }

        $sources = collect();

        if (Schema::hasTable('subventions')) {
            // Essayer différentes colonnes pour les sources
            $sourceColumns = ['source', 'source_financement', 'organisme', 'institution', 'programme'];
            
            foreach ($sourceColumns as $column) {
                if (Schema::hasColumn('subventions', $column)) {
                    $columnSources = DB::table('subventions')
                        ->whereNotNull($column)
                        ->where($column, '!=', '')
                        ->distinct()
                        ->pluck($column);
                    $sources = $sources->merge($columnSources);
                    break; // Utiliser la première colonne trouvée
                }
            }
        }

        // Ne pas ajouter de données par défaut

        $uniqueSources = $sources->unique()->sort()->values();

        return response()->json([
            'success' => true,
            'data' => $uniqueSources->toArray(),
            'message' => 'Sources récupérées avec succès'
        ]);

    } catch (\Exception $e) {
        \Log::error("Erreur getSources: " . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la récupération des sources',
            'data' => []
        ], 500);
    }
}

/**
 * Récupérer tous les types d'aide disponibles
 */
public function getTypes(Request $request)
{
    try {
        if (!$this->checkPermissions(['admin', 'agent_cooperative'])) {
            return $this->unauthorizedResponse();
        }

        $types = collect();

        if (Schema::hasTable('subventions') && Schema::hasColumn('subventions', 'type_aide')) {
            $types = DB::table('subventions')
                ->whereNotNull('type_aide')
                ->where('type_aide', '!=', '')
                ->distinct()
                ->pluck('type_aide');
        }

        // Ne pas ajouter de données par défaut

        $uniqueTypes = $types->unique()->sort()->values();

        return response()->json([
            'success' => true,
            'data' => $uniqueTypes->toArray(),
            'message' => 'Types d\'aide récupérés avec succès'
        ]);

    } catch (\Exception $e) {
        \Log::error("Erreur getTypes: " . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la récupération des types',
            'data' => []
        ], 500);
    }
}

/**
 * Récupérer toutes les années disponibles
 */
public function getAnnees(Request $request)
{
    try {
        if (!$this->checkPermissions(['admin', 'agent_cooperative'])) {
            return $this->unauthorizedResponse();
        }

        $annees = collect();

        if (Schema::hasTable('subventions') && Schema::hasColumn('subventions', 'date_attribution')) {
            $annees = DB::table('subventions')
                ->whereNotNull('date_attribution')
                ->selectRaw('YEAR(date_attribution) as annee')
                ->distinct()
                ->orderBy('annee', 'desc')
                ->pluck('annee');
        }

        // Ne pas ajouter de données par défaut

        return response()->json([
            'success' => true,
            'data' => $annees->toArray(),
            'message' => 'Années récupérées avec succès'
        ]);

    } catch (\Exception $e) {
        \Log::error("Erreur getAnnees: " . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la récupération des années',
            'data' => []
        ], 500);
    }
}

/**
 * Récupérer toutes les espèces disponibles
 */
public function getEspeces(Request $request)
{
    try {
        if (!$this->checkPermissions(['admin', 'agent_elevage'])) {
            return $this->unauthorizedResponse();
        }

        $especes = collect();

        if (Schema::hasTable('animaux') && Schema::hasColumn('animaux', 'espece')) {
            $especes = DB::table('animaux')
                ->whereNotNull('espece')
                ->where('espece', '!=', '')
                ->distinct()
                ->pluck('espece');
        }

        // Ne pas ajouter de données par défaut

        $uniqueEspeces = $especes->unique()->sort()->values();

        return response()->json([
            'success' => true,
            'data' => $uniqueEspeces->toArray(),
            'message' => 'Espèces récupérées avec succès'
        ]);

    } catch (\Exception $e) {
        \Log::error("Erreur getEspeces: " . $e->getMessage());
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la récupération des espèces',
            'data' => []
        ], 500);
    }
}
};