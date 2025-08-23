<?php

namespace App\Http\Controllers;

use App\Models\Cooperative;
use App\Models\Eleveur;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Illuminate\Routing\Controller;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class CooperativeMembresController extends Controller
{
    /**
     * Obtenir les éleveurs membres d'une coopérative
     */
    public function getMembres(Request $request, int $cooperativeId): JsonResponse
    {
        try {
            $cooperative = Cooperative::find($cooperativeId);

            if (!$cooperative) {
                return response()->json([
                    'success' => false,
                    'message' => 'Coopérative non trouvée'
                ], 404);
            }

            // Paramètres de pagination
            $perPage = min((int) $request->input('per_page', 15), 100);
            $search = $request->input('search');

            // Query pour les membres
            $query = $cooperative->eleveurs();

            // Filtres de recherche - utiliser les vraies colonnes de la table eleveurs
            if (!empty($search)) {
                $query->where(function($q) use ($search) {
                    $q->where('nom_complet', 'like', "%{$search}%")
                      ->orWhere('cin', 'like', "%{$search}%")
                      ->orWhere('telephone', 'like', "%{$search}%");
                });
            }

            // Ajouter les colonnes pivot et paginer
            $membres = $query->withPivot(['created_at'])
                           ->orderBy('nom_complet')
                           ->paginate($perPage);

            // Transformer les données pour incluer les infos pivot
            $membresData = $membres->map(function($eleveur) {
                return [
                    'id' => $eleveur->id,
                    'nom_complet' => $eleveur->nom_complet,
                    'cin' => $eleveur->cin,
                    'telephone' => $eleveur->telephone,
                    'commune' => $eleveur->commune,
                    'province' => $eleveur->province,
                    'adresse' => $eleveur->adresse,
                    // Utiliser created_at du pivot comme date d'adhésion
                    'date_adhesion' => $eleveur->pivot->created_at 
                        ? Carbon::parse($eleveur->pivot->created_at)->format('Y-m-d')
                        : null
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $membresData,
                'pagination' => [
                    'current_page' => $membres->currentPage(),
                    'last_page' => $membres->lastPage(),
                    'per_page' => $membres->perPage(),
                    'total' => $membres->total(),
                    'from' => $membres->firstItem(),
                    'to' => $membres->lastItem()
                ],
                'message' => 'Membres récupérés avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des membres: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des membres',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtenir les éleveurs disponibles (non membres de cette coopérative)
     */
    public function getEleveursDisponibles(Request $request, int $cooperativeId): JsonResponse
    {
        try {
            $cooperative = Cooperative::find($cooperativeId);

            if (!$cooperative) {
                return response()->json([
                    'success' => false,
                    'message' => 'Coopérative non trouvée'
                ], 404);
            }

            $search = $request->input('search');
            $limit = min((int) $request->input('limit', 20), 50);

            // Query pour les éleveurs non membres - utiliser le scope corrigé
            $query = Eleveur::nonMembres($cooperativeId);

            // Filtres de recherche - utiliser les vraies colonnes
            if (!empty($search)) {
                $query->where(function($q) use ($search) {
                    $q->where('nom_complet', 'like', "%{$search}%")
                      ->orWhere('cin', 'like', "%{$search}%")
                      ->orWhere('telephone', 'like', "%{$search}%");
                });
            }

            $eleveurs = $query->orderBy('nom_complet')
                            ->limit($limit)
                            ->get(['id', 'nom_complet', 'cin', 'telephone', 'commune', 'province']);

            return response()->json([
                'success' => true,
                'data' => $eleveurs,
                'message' => 'Éleveurs disponibles récupérés avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des éleveurs disponibles: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des éleveurs disponibles',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Ajouter un éleveur à la coopérative
     */
    public function ajouterMembre(Request $request, int $cooperativeId): JsonResponse
    {
        try {
            $cooperative = Cooperative::find($cooperativeId);

            if (!$cooperative) {
                return response()->json([
                    'success' => false,
                    'message' => 'Coopérative non trouvée'
                ], 404);
            }

            $validated = $request->validate([
                'eleveur_id' => 'required|integer|exists:eleveurs,id'
            ]);

            $eleveurId = $validated['eleveur_id'];

            // Vérifier si l'éleveur n'est pas déjà membre
            if ($cooperative->eleveurs()->where('eleveur_id', $eleveurId)->exists()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cet éleveur est déjà membre de cette coopérative'
                ], 400);
            }

            // Ajouter l'éleveur à la coopérative (la date d'adhésion sera created_at)
            $cooperative->eleveurs()->attach($eleveurId);

            // Récupérer l'éleveur avec les infos pivot
            $eleveur = $cooperative->eleveurs()
                                  ->where('eleveur_id', $eleveurId)
                                  ->withPivot(['created_at'])
                                  ->first();

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $eleveur->id,
                    'nom_complet' => $eleveur->nom_complet,
                    'cin' => $eleveur->cin,
                    'telephone' => $eleveur->telephone,
                    'commune' => $eleveur->commune,
                    'province' => $eleveur->province,
                    'date_adhesion' => $eleveur->pivot->created_at 
                        ? Carbon::parse($eleveur->pivot->created_at)->format('Y-m-d')
                        : Carbon::now()->format('Y-m-d')
                ],
                'message' => 'Membre ajouté avec succès à la coopérative'
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur lors de l\'ajout du membre: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'ajout du membre',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Retirer un éleveur de la coopérative
     */
    public function retirerMembre(int $cooperativeId, int $eleveurId): JsonResponse
    {
        try {
            $cooperative = Cooperative::find($cooperativeId);

            if (!$cooperative) {
                return response()->json([
                    'success' => false,
                    'message' => 'Coopérative non trouvée'
                ], 404);
            }

            // Vérifier si l'éleveur est membre
            if (!$cooperative->eleveurs()->where('eleveur_id', $eleveurId)->exists()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cet éleveur n\'est pas membre de cette coopérative'
                ], 400);
            }

            // Retirer l'éleveur
            $cooperative->eleveurs()->detach($eleveurId);

            return response()->json([
                'success' => true,
                'message' => 'Membre retiré avec succès de la coopérative'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la suppression du membre: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression du membre',
                'error' => $e->getMessage()
            ], 500);
        }
    }

}