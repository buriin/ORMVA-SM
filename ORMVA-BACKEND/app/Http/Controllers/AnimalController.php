<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Eleveur;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Illuminate\Routing\Controller;
use Illuminate\Http\JsonResponse;

class AnimalController extends Controller
{
    /**
     * Afficher la liste des animaux
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Animal::query();

            // Filtres de recherche
            $search = $request->input('search');
            if (!empty($search)) {
                $query->where(function($q) use ($search) {
                    $q->where('espece', 'like', "%{$search}%")
                      ->orWhere('race', 'like', "%{$search}%")
                      ->orWhereHas('eleveur', function($eleveurQuery) use ($search) {
                          $eleveurQuery->where('nom_complet', 'like', "%{$search}%");
                      });
                });
            }

            // Filtre par espèce
            $espece = $request->input('espece');
            if (!empty($espece)) {
                $query->where('espece', $espece);
            }

            // Filtre par éleveur
            $eleveurId = $request->input('eleveur_id');
            if (!empty($eleveurId)) {
                $query->where('eleveur_id', $eleveurId);
            }

            // Filtre par race
            $race = $request->input('race');
            if (!empty($race)) {
                $query->where('race', $race);
            }

            // SOLUTION 1: Vérifier si l'utilisateur veut tous les éléments
            $showAll = $request->input('show_all', false);
            
            if ($showAll) {
                // Récupérer tous les animaux sans pagination
                $animaux = $query->with('eleveur')
                                ->orderBy('date_enregistrement', 'desc')
                                ->get();

                return response()->json([
                    'success' => true,
                    'data' => $animaux,
                    'message' => 'Liste complète des animaux récupérée avec succès',
                    'total' => $animaux->count()
                ]);
            } else {
                // SOLUTION 2: Augmenter la limite par défaut ou permettre plus d'éléments
                $perPage = min((int) $request->input('per_page', 100), 1000); // Augmenté de 15 à 100 par défaut
                $animaux = $query->with('eleveur')
                                ->orderBy('date_enregistrement', 'desc')
                                ->paginate($perPage);

                return response()->json([
                    'success' => true,
                    'data' => $animaux->items(),
                    'pagination' => [
                        'current_page' => $animaux->currentPage(),
                        'last_page' => $animaux->lastPage(),
                        'per_page' => $animaux->perPage(),
                        'total' => $animaux->total(),
                        'from' => $animaux->firstItem(),
                        'to' => $animaux->lastItem()
                    ],
                    'message' => 'Liste des animaux récupérée avec succès'
                ]);
            }

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des animaux: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des animaux',
                'error' => $e->getMessage()
            ], 500);
        }
    }


    /**
     * Afficher un animal spécifique
     */
    public function show(int $id): JsonResponse
    {
        try {
            $animal = Animal::with('eleveur')->find($id);

            if (!$animal) {
                return response()->json([
                    'success' => false,
                    'message' => 'Animal non trouvé'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $animal,
                'message' => 'Animal récupéré avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération de l\'animal: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de l\'animal',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Créer un nouvel animal
     */
    public function store(Request $request): JsonResponse
    {
        try {
            // Validation améliorée
            $validated = $request->validate([
                'eleveur_id' => 'required|integer|exists:eleveurs,id',
                'espece' => 'required|string|max:50',
                'race' => 'nullable|string|max:50',
                'nombre' => 'required|integer|min:1|max:10000',
            ], [
                'eleveur_id.required' => 'L\'éleveur est obligatoire',
                'eleveur_id.exists' => 'L\'éleveur sélectionné n\'existe pas',
                'espece.required' => 'L\'espèce est obligatoire',
                'nombre.required' => 'Le nombre est obligatoire',
                'nombre.min' => 'Le nombre doit être au moins 1',
                'nombre.max' => 'Le nombre ne peut pas dépasser 10000'
            ]);

            // Vérifier que l'éleveur existe et est actif
            $eleveur = Eleveur::find($validated['eleveur_id']);
            if (!$eleveur) {
                return response()->json([
                    'success' => false,
                    'message' => 'Éleveur non trouvé'
                ], 404);
            }

            $animal = Animal::create([
                'eleveur_id' => $validated['eleveur_id'],
                'espece' => trim($validated['espece']),
                'race' => !empty($validated['race']) ? trim($validated['race']) : null,
                'nombre' => $validated['nombre'],
                'date_enregistrement' => now(),
            ]);

            // Charger la relation eleveur
            $animal->load('eleveur');

            return response()->json([
                'success' => true,
                'data' => $animal,
                'message' => 'Animal créé avec succès'
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
            
        } catch (\Exception $e) {
            Log::error('Erreur lors de la création de l\'animal: ' . $e->getMessage(), [
                'request_data' => $request->all(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de l\'animal',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour un animal
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $animal = Animal::find($id);

            if (!$animal) {
                return response()->json([
                    'success' => false,
                    'message' => 'Animal non trouvé'
                ], 404);
            }

            $validated = $request->validate([
                'eleveur_id' => 'required|integer|exists:eleveurs,id',
                'espece' => 'required|string|max:50',
                'race' => 'nullable|string|max:50',
                'nombre' => 'required|integer|min:1|max:10000',
            ], [
                'eleveur_id.required' => 'L\'éleveur est obligatoire',
                'eleveur_id.exists' => 'L\'éleveur sélectionné n\'existe pas',
                'espece.required' => 'L\'espèce est obligatoire',
                'nombre.required' => 'Le nombre est obligatoire',
                'nombre.min' => 'Le nombre doit être au moins 1'
            ]);

            $animal->update([
                'eleveur_id' => $validated['eleveur_id'],
                'espece' => trim($validated['espece']),
                'race' => !empty($validated['race']) ? trim($validated['race']) : null,
                'nombre' => $validated['nombre'],
            ]);

            $animal->load('eleveur');

            return response()->json([
                'success' => true,
                'data' => $animal,
                'message' => 'Animal mis à jour avec succès'
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la mise à jour de l\'animal: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de l\'animal',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer un animal
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $animal = Animal::find($id);

            if (!$animal) {
                return response()->json([
                    'success' => false,
                    'message' => 'Animal non trouvé'
                ], 404);
            }

            $animal->delete();

            return response()->json([
                'success' => true,
                'message' => 'Animal supprimé avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la suppression de l\'animal: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de l\'animal',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir les animaux d'un éleveur spécifique
     */
    public function getByEleveur(int $eleveurId): JsonResponse
    {
        try {
            $eleveur = Eleveur::find($eleveurId);

            if (!$eleveur) {
                return response()->json([
                    'success' => false,
                    'message' => 'Éleveur non trouvé'
                ], 404);
            }

            $animaux = Animal::where('eleveur_id', $eleveurId)
                            ->with('eleveur')
                            ->orderBy('espece')
                            ->orderBy('race')
                            ->get();

            return response()->json([
                'success' => true,
                'data' => $animaux,
                'message' => 'Animaux de l\'éleveur récupérés avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des animaux de l\'éleveur: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des animaux',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir les espèces disponibles
     */
    public function getEspeces(): JsonResponse
    {
        try {
            $especes = Animal::distinct()
                           ->whereNotNull('espece')
                           ->where('espece', '!=', '')
                           ->pluck('espece')
                           ->filter()
                           ->sort()
                           ->values();

            return response()->json([
                'success' => true,
                'data' => $especes,
                'message' => 'Espèces récupérées avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des espèces: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des espèces',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir les races disponibles pour une espèce
     */
    public function getRacesByEspece(string $espece): JsonResponse
    {
        try {
            $races = Animal::where('espece', $espece)
                          ->whereNotNull('race')
                          ->where('race', '!=', '')
                          ->distinct()
                          ->pluck('race')
                          ->filter()
                          ->sort()
                          ->values();

            return response()->json([
                'success' => true,
                'data' => $races,
                'message' => 'Races récupérées avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des races: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des races',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}