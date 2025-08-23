<?php

namespace App\Http\Controllers;

use App\Models\Eleveur;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Routing\Controller;
use Illuminate\Http\JsonResponse;

class EleveurController extends Controller
{
    /**
     * Afficher la liste des éleveurs
     */
    public function index(Request $request): JsonResponse
    {
        try {
            Log::info('🔍 Récupération des éleveurs...');
            
            $query = Eleveur::query();

            // Filtres de recherche
            $search = $request->input('search');
            if (!empty($search)) {
                $query->where(function($q) use ($search) {
                    $q->where('nom_complet', 'like', "%{$search}%")
                      ->orWhere('cin', 'like', "%{$search}%")
                      ->orWhere('telephone', 'like', "%{$search}%")
                      ->orWhere('commune', 'like', "%{$search}%");
                });
            }

            // Filtre par commune
            $commune = $request->input('commune');
            if (!empty($commune)) {
                $query->where('commune', $commune);
            }

            // Filtre par province
            $province = $request->input('province');
            if (!empty($province)) {
                $query->where('province', $province);
            }

            // Récupérer TOUS les éleveurs avec leurs animaux
            $eleveurs = $query->with(['animaux', 'cooperatives'])
                            ->withCount(['animaux', 'cooperatives', 'subventions'])
                            ->orderBy('nom_complet')
                            ->get();

            Log::info("📊 Nombre d'éleveurs trouvés: " . $eleveurs->count());

            // Transformer les données pour le frontend avec les types d'animaux
            $eleveursData = $eleveurs->map(function($eleveur) {
                // Calculer les types d'animaux avec leurs quantités
                $typesAnimaux = $eleveur->animaux->groupBy('espece')->map(function($animauxParEspece, $espece) {
                    $totalNombre = $animauxParEspece->sum('nombre');
                    $races = $animauxParEspece->pluck('race')->filter()->unique()->values();
                    
                    return [
                        'espece' => $espece,
                        'total' => $totalNombre,
                        'races' => $races->toArray()
                    ];
                })->values();

                // Créer une chaîne descriptive des animaux
                $animauxDescription = $typesAnimaux->map(function($type) {
                    $description = $type['espece'] . ' (' . $type['total'] . ')';
                    if (!empty($type['races'])) {
                        $description .= ' [' . implode(', ', $type['races']) . ']';
                    }
                    return $description;
                })->join(', ');

                return [
                    'id' => $eleveur->id,
                    'nom_complet' => $eleveur->nom_complet,
                    'cin' => $eleveur->cin,
                    'telephone' => $eleveur->telephone,
                    'adresse' => $eleveur->adresse,
                    'commune' => $eleveur->commune,
                    'province' => $eleveur->province,
                    'date_enregistrement' => $eleveur->date_enregistrement,
                    'animaux_count' => $eleveur->animaux_count ?? 0,
                    'cooperatives_count' => $eleveur->cooperatives_count ?? 0,
                    'subventions_count' => $eleveur->subventions_count ?? 0,
                    'animaux' => $eleveur->animaux,
                    'cooperatives' => $eleveur->cooperatives,
                    // Nouvelles données pour les types d'animaux
                    'types_animaux' => $typesAnimaux->toArray(),
                    'animaux_description' => $animauxDescription ?: 'Aucun animal',
                    'created_at' => $eleveur->created_at,
                    'updated_at' => $eleveur->updated_at,
                ];
            })->toArray();

            return response()->json([
                'success' => true,
                'data' => $eleveursData,
                'message' => 'Liste des éleveurs récupérée avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('❌ Erreur lors de la récupération des éleveurs: ' . $e->getMessage());
            Log::error('❌ Stack trace: ' . $e->getTraceAsString());
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des éleveurs: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher un éleveur spécifique avec détails des animaux
     */
    public function show(int $id): JsonResponse
    {
        try {
            $eleveur = Eleveur::with(['animaux', 'cooperatives', 'subventions'])
                             ->withCount(['animaux', 'cooperatives', 'subventions'])
                             ->find($id);

            if (!$eleveur) {
                return response()->json([
                    'success' => false,
                    'message' => 'Éleveur non trouvé'
                ], 404);
            }

            // Ajouter les types d'animaux pour cet éleveur spécifique
            $typesAnimaux = $eleveur->animaux->groupBy('espece')->map(function($animauxParEspece, $espece) {
                $totalNombre = $animauxParEspece->sum('nombre');
                $races = $animauxParEspece->pluck('race')->filter()->unique()->values();
                
                return [
                    'espece' => $espece,
                    'total' => $totalNombre,
                    'races' => $races->toArray(),
                    'details' => $animauxParEspece->map(function($animal) {
                        return [
                            'id' => $animal->id,
                            'race' => $animal->race,
                            'nombre' => $animal->nombre,
                            'date_enregistrement' => $animal->date_enregistrement
                        ];
                    })->toArray()
                ];
            })->values();

            $eleveurData = $eleveur->toArray();
            $eleveurData['types_animaux'] = $typesAnimaux->toArray();
            $eleveurData['animaux_description'] = $typesAnimaux->map(function($type) {
                $description = $type['espece'] . ' (' . $type['total'] . ')';
                if (!empty($type['races'])) {
                    $description .= ' [' . implode(', ', $type['races']) . ']';
                }
                return $description;
            })->join(', ') ?: 'Aucun animal';

            return response()->json([
                'success' => true,
                'data' => $eleveurData,
                'message' => 'Éleveur récupéré avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération de l\'éleveur: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de l\'éleveur'
            ], 500);
        }
    }

    // ... le reste des méthodes reste inchangé (store, update, destroy, etc.)
    
    /**
     * Créer un nouvel éleveur
     */
    public function store(Request $request): JsonResponse
    {
        try {
            Log::info('➕ Création d\'un nouvel éleveur');
            Log::info('📝 Données reçues: ' . json_encode($request->all()));

            $validated = $request->validate([
                'nom_complet' => 'required|string|max:150',
                'cin' => 'required|string|max:20|unique:eleveurs',
                'telephone' => 'required|string|max:20',
                'adresse' => 'required|string|max:255',
                'commune' => 'required|string|max:100',
                'province' => 'required|string|max:100',
            ]);

            $eleveur = Eleveur::create([
                'nom_complet' => $validated['nom_complet'],
                'cin' => $validated['cin'],
                'telephone' => $validated['telephone'],
                'adresse' => $validated['adresse'],
                'commune' => $validated['commune'],
                'province' => $validated['province'],
                'date_enregistrement' => now(),
            ]);

            Log::info('✅ Éleveur créé avec succès: ' . $eleveur->id);

            return response()->json([
                'success' => true,
                'data' => $eleveur,
                'message' => 'Éleveur créé avec succès'
            ], 201);

        } catch (ValidationException $e) {
            Log::warning('⚠️ Erreur de validation: ' . json_encode($e->errors()));
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('❌ Erreur lors de la création de l\'éleveur: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de l\'éleveur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour un éleveur
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            Log::info("✏️ Mise à jour de l'éleveur ID: $id");
            
            $eleveur = Eleveur::find($id);

            if (!$eleveur) {
                return response()->json([
                    'success' => false,
                    'message' => 'Éleveur non trouvé'
                ], 404);
            }

            $validated = $request->validate([
                'nom_complet' => 'required|string|max:150',
                'cin' => 'required|string|max:20|unique:eleveurs,cin,' . $id,
                'telephone' => 'required|string|max:20',
                'adresse' => 'required|string|max:255',
                'commune' => 'required|string|max:100',
                'province' => 'required|string|max:100',
            ]);

            $eleveur->update([
                'nom_complet' => $validated['nom_complet'],
                'cin' => $validated['cin'],
                'telephone' => $validated['telephone'],
                'adresse' => $validated['adresse'],
                'commune' => $validated['commune'],
                'province' => $validated['province'],
            ]);

            Log::info('✅ Éleveur mis à jour avec succès');

            return response()->json([
                'success' => true,
                'data' => $eleveur,
                'message' => 'Éleveur mis à jour avec succès'
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('❌ Erreur lors de la mise à jour de l\'éleveur: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de l\'éleveur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer un éleveur avec suppression en cascade des données associées
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            Log::info("🗑️ Suppression de l'éleveur ID: $id avec données associées");
            
            $eleveur = Eleveur::with(['animaux', 'subventions', 'cooperatives'])->find($id);

            if (!$eleveur) {
                return response()->json([
                    'success' => false,
                    'message' => 'Éleveur non trouvé'
                ], 404);
            }

            // Utiliser une transaction pour assurer la cohérence
            DB::beginTransaction();
            
            try {
                // 1. Compter les éléments à supprimer pour logs
                $animauxCount = $eleveur->animaux()->count();
                $subventionsCount = $eleveur->subventions()->count();
                $cooperativesCount = $eleveur->cooperatives()->count();
                
                Log::info("📊 Données à supprimer: {$animauxCount} animaux, {$subventionsCount} subventions, {$cooperativesCount} relations coopératives");

                // 2. Supprimer les animaux associés
                if ($animauxCount > 0) {
                    $eleveur->animaux()->delete();
                    Log::info("✅ {$animauxCount} animaux supprimés");
                }

                // 3. Supprimer les subventions associées
                if ($subventionsCount > 0) {
                    $eleveur->subventions()->delete();
                    Log::info("✅ {$subventionsCount} subventions supprimées");
                }

                // 4. Détacher les relations avec les coopératives (table pivot)
                if ($cooperativesCount > 0) {
                    $eleveur->cooperatives()->detach();
                    Log::info("✅ Relations avec {$cooperativesCount} coopératives supprimées");
                }

                // 5. Supprimer l'éleveur lui-même
                $eleveurNom = $eleveur->nom_complet;
                $eleveur->delete();
                
                // Confirmer la transaction
                DB::commit();
                
                Log::info("✅ Éleveur '{$eleveurNom}' et toutes ses données associées supprimés avec succès");

                return response()->json([
                    'success' => true,
                    'message' => "Éleveur '{$eleveurNom}' et toutes ses données associées supprimés avec succès",
                    'details' => [
                        'animaux_supprimes' => $animauxCount,
                        'subventions_supprimees' => $subventionsCount,
                        'relations_cooperatives_supprimees' => $cooperativesCount
                    ]
                ]);

            } catch (\Exception $e) {
                // Annuler la transaction en cas d'erreur
                DB::rollBack();
                throw $e;
            }

        } catch (\Exception $e) {
            Log::error('❌ Erreur lors de la suppression de l\'éleveur: ' . $e->getMessage());
            Log::error('❌ Stack trace: ' . $e->getTraceAsString());
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de l\'éleveur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir le résumé des données associées à un éleveur avant suppression
     */
    public function getDeleteSummary(int $id): JsonResponse
    {
        try {
            $eleveur = Eleveur::withCount(['animaux', 'subventions', 'cooperatives'])->find($id);

            if (!$eleveur) {
                return response()->json([
                    'success' => false,
                    'message' => 'Éleveur non trouvé'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'eleveur' => [
                        'id' => $eleveur->id,
                        'nom_complet' => $eleveur->nom_complet,
                        'cin' => $eleveur->cin
                    ],
                    'donnees_associees' => [
                        'animaux' => $eleveur->animaux_count,
                        'subventions' => $eleveur->subventions_count,
                        'cooperatives' => $eleveur->cooperatives_count
                    ],
                    'suppression_en_cascade' => true
                ],
                'message' => 'Résumé de suppression récupéré avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération du résumé: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération du résumé'
            ], 500);
        }
    }

    /**
     * Associer un éleveur à une coopérative
     */
    public function attachCooperative(Request $request, int $id): JsonResponse
    {
        try {
            $eleveur = Eleveur::find($id);

            if (!$eleveur) {
                return response()->json([
                    'success' => false,
                    'message' => 'Éleveur non trouvé'
                ], 404);
            }

            $validated = $request->validate([
                'cooperative_id' => 'required|exists:cooperatives,id'
            ]);

            // Vérifier si l'association existe déjà
            if ($eleveur->cooperatives()->where('cooperative_id', $validated['cooperative_id'])->exists()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cet éleveur est déjà membre de cette coopérative'
                ], 400);
            }

            $eleveur->cooperatives()->attach($validated['cooperative_id']);

            return response()->json([
                'success' => true,
                'message' => 'Éleveur associé à la coopérative avec succès'
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur lors de l\'association: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'association'
            ], 500);
        }
    }

    /**
     * Désassocier un éleveur d'une coopérative
     */
    public function detachCooperative(int $id, int $cooperativeId): JsonResponse
    {
        try {
            $eleveur = Eleveur::find($id);

            if (!$eleveur) {
                return response()->json([
                    'success' => false,
                    'message' => 'Éleveur non trouvé'
                ], 404);
            }

            $detached = $eleveur->cooperatives()->detach($cooperativeId);

            if ($detached === 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Aucune association trouvée entre cet éleveur et cette coopérative'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'Éleveur désassocié de la coopérative avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la désassociation: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la désassociation'
            ], 500);
        }
    }

    /**
     * Obtenir les communes disponibles
     */
    public function getCommunes(): JsonResponse
    {
        try {
            $communes = Eleveur::distinct()
                             ->whereNotNull('commune')
                             ->pluck('commune')
                             ->filter()
                             ->sort()
                             ->values()
                             ->toArray();

            return response()->json([
                'success' => true,
                'data' => $communes,
                'message' => 'Communes récupérées avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des communes: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des communes'
            ], 500);
        }
    }

    /**
     * Obtenir les provinces disponibles
     */
    public function getProvinces(): JsonResponse
    {
        try {
            $provinces = Eleveur::distinct()
                              ->whereNotNull('province')
                              ->pluck('province')
                              ->filter()
                              ->sort()
                              ->values()
                              ->toArray();

            return response()->json([
                'success' => true,
                'data' => $provinces,
                'message' => 'Provinces récupérées avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des provinces: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des provinces'
            ], 500);
        }
    }
}