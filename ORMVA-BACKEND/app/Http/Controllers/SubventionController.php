<?php

namespace App\Http\Controllers;

use App\Models\Subvention;
use App\Models\Eleveur;
use App\Models\Cooperative;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Illuminate\Routing\Controller;
use Illuminate\Http\JsonResponse;

class SubventionController extends Controller
{
    /**
     * Afficher la liste des subventions
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Subvention::query();

            // Filtres de recherche
            $search = $request->input('search');
            if (!empty($search)) {
                $query->where(function($q) use ($search) {
                    $q->where('type_aide', 'like', "%{$search}%")
                      ->orWhere('source', 'like', "%{$search}%")
                      ->orWhere('description', 'like', "%{$search}%");
                });
            }

            // Filtre par type d'aide
            $type = $request->input('type_aide');
            if (!empty($type)) {
                $query->where('type_aide', $type);
            }

            // Filtre par source
            $source = $request->input('source');
            if (!empty($source)) {
                $query->where('source', $source);
            }

            // Filtre par type de bénéficiaire
            $beneficiaireType = $request->input('beneficiaire_type');
            if (!empty($beneficiaireType)) {
                $query->where('beneficiaire_type', $beneficiaireType);
            }

            // Filtre par année
            $annee = $request->input('annee');
            if (!empty($annee)) {
                $query->whereYear('date_attribution', $annee);
            }

            // Pagination
            $perPage = (int) $request->input('per_page', 1000);
            $subventions = $query->orderBy('date_attribution', 'desc')
                                ->paginate($perPage);

            // Enrichir les données avec les noms des bénéficiaires
            $enrichedSubventions = $subventions->getCollection()->map(function ($subvention) {
                $subventionArray = $subvention->toArray();
                $subventionArray['beneficiaire_nom'] = $subvention->beneficiaire_nom;
                return $subventionArray;
            });

            $subventions->setCollection($enrichedSubventions);

            return response()->json([
                'success' => true,
                'data' => $subventions->items(),
                'pagination' => [
                    'current_page' => $subventions->currentPage(),
                    'last_page' => $subventions->lastPage(),
                    'per_page' => $subventions->perPage(),
                    'total' => $subventions->total(),
                    'from' => $subventions->firstItem(),
                    'to' => $subventions->lastItem(),
                ],
                'message' => 'Liste des subventions récupérée avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des subventions: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des subventions'
            ], 500);
        }
    }

    /**
     * Afficher une subvention spécifique
     */
    public function show(int $id): JsonResponse
    {
        try {
            $subvention = Subvention::find($id);

            if (!$subvention) {
                return response()->json([
                    'success' => false,
                    'message' => 'Subvention non trouvée'
                ], 404);
            }

            $subventionData = $subvention->toArray();
            $subventionData['beneficiaire_nom'] = $subvention->beneficiaire_nom;

            return response()->json([
                'success' => true,
                'data' => $subventionData,
                'message' => 'Subvention récupérée avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération de la subvention: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de la subvention'
            ], 500);
        }
    }

    /**
     * Créer une nouvelle subvention
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'beneficiaire_type' => 'required|in:eleveur,cooperative',
                'beneficiaire_id' => 'required|integer|min:1',
                'type_aide' => 'required|string|max:150',
                'montant' => 'required|numeric|min:0',
                'date_attribution' => 'required|date',
                'source' => 'nullable|string|max:150',
                'description' => 'nullable|string|max:1000',
            ]);

            // Vérifier que le bénéficiaire existe
            if ($validated['beneficiaire_type'] === 'eleveur') {
                $beneficiaire = Eleveur::find($validated['beneficiaire_id']);
            } else {
                $beneficiaire = Cooperative::find($validated['beneficiaire_id']);
            }

            if (!$beneficiaire) {
                return response()->json([
                    'success' => false,
                    'message' => 'Bénéficiaire non trouvé'
                ], 404);
            }

            $subvention = Subvention::create($validated);

            // Enrichir avec le nom du bénéficiaire
            $subventionData = $subvention->toArray();
            $subventionData['beneficiaire_nom'] = $subvention->beneficiaire_nom;

            return response()->json([
                'success' => true,
                'data' => $subventionData,
                'message' => 'Subvention créée avec succès'
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la création de la subvention: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de la subvention'
            ], 500);
        }
    }

    /**
     * Mettre à jour une subvention
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            $subvention = Subvention::find($id);

            if (!$subvention) {
                return response()->json([
                    'success' => false,
                    'message' => 'Subvention non trouvée'
                ], 404);
            }

            $validated = $request->validate([
                'beneficiaire_type' => 'required|in:eleveur,cooperative',
                'beneficiaire_id' => 'required|integer|min:1',
                'type_aide' => 'required|string|max:150',
                'montant' => 'required|numeric|min:0',
                'date_attribution' => 'required|date',
                'source' => 'nullable|string|max:150',
                'description' => 'nullable|string|max:1000',
            ]);

            // Vérifier que le bénéficiaire existe
            if ($validated['beneficiaire_type'] === 'eleveur') {
                $beneficiaire = Eleveur::find($validated['beneficiaire_id']);
            } else {
                $beneficiaire = Cooperative::find($validated['beneficiaire_id']);
            }

            if (!$beneficiaire) {
                return response()->json([
                    'success' => false,
                    'message' => 'Bénéficiaire non trouvé'
                ], 404);
            }

            $subvention->update($validated);

            // Enrichir avec le nom du bénéficiaire
            $subventionData = $subvention->fresh()->toArray();
            $subventionData['beneficiaire_nom'] = $subvention->beneficiaire_nom;

            return response()->json([
                'success' => true,
                'data' => $subventionData,
                'message' => 'Subvention mise à jour avec succès'
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la mise à jour de la subvention: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de la subvention'
            ], 500);
        }
    }

    /**
     * Supprimer une subvention
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            $subvention = Subvention::find($id);

            if (!$subvention) {
                return response()->json([
                    'success' => false,
                    'message' => 'Subvention non trouvée'
                ], 404);
            }

            $subvention->delete();

            return response()->json([
                'success' => true,
                'message' => 'Subvention supprimée avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la suppression de la subvention: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de la subvention'
            ], 500);
        }
    }

    /**
     * Obtenir les éleveurs disponibles pour les subventions
     */
    public function getBeneficiairesEleveurs(Request $request): JsonResponse
    {
        try {
            $search = $request->input('search', '');
            $limit = (int) $request->input('limit', 50);

            $query = Eleveur::query();

            if (!empty($search)) {
                $query->where(function($q) use ($search) {
                    $q->where('nom', 'like', "%{$search}%")
                      ->orWhere('prenom', 'like', "%{$search}%")
                      ->orWhere('cin', 'like', "%{$search}%")
                      ->orWhere('telephone', 'like', "%{$search}%");
                });
            }

            $eleveurs = $query->select([
                'id',
                'nom',
                'prenom',
                'cin',
                'telephone',
                'commune',
                'province'
            ])
            ->orderBy('nom')
            ->orderBy('prenom')
            ->limit($limit)
            ->get();

            // Formatter les données pour l'affichage
            $formattedEleveurs = $eleveurs->map(function ($eleveur) {
                return [
                    'id' => $eleveur->id,
                    'nom_complet' => trim($eleveur->nom . ' ' . $eleveur->prenom),
                    'cin' => $eleveur->cin,
                    'telephone' => $eleveur->telephone,
                    'localisation' => trim(($eleveur->commune ?? '') . ', ' . ($eleveur->province ?? '')),
                    'display_text' => trim($eleveur->nom . ' ' . $eleveur->prenom) . 
                                   ($eleveur->cin ? ' (CIN: ' . $eleveur->cin . ')' : '') .
                                   ($eleveur->commune ? ' - ' . $eleveur->commune : '')
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $formattedEleveurs,
                'message' => 'Éleveurs récupérés avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des éleveurs: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des éleveurs',
                'data' => []
            ], 500);
        }
    }

    /**
     * Obtenir les coopératives disponibles pour les subventions
     */
    public function getBeneficiairesCooperatives(Request $request): JsonResponse
    {
        try {
            $search = $request->input('search', '');
            $limit = (int) $request->input('limit', 50);

            $query = Cooperative::query();

            if (!empty($search)) {
                $query->where(function($q) use ($search) {
                    $q->where('nom', 'like', "%{$search}%")
                      ->orWhere('numero_autorisation', 'like', "%{$search}%")
                      ->orWhere('secteur_activite', 'like', "%{$search}%");
                });
            }

            $cooperatives = $query->select([
                'id',
                'nom',
                'numero_autorisation',
                'secteur_activite',
                'province',
                'commune'
            ])
            ->orderBy('nom')
            ->limit($limit)
            ->get();

            // Formatter les données pour l'affichage
            $formattedCooperatives = $cooperatives->map(function ($cooperative) {
                return [
                    'id' => $cooperative->id,
                    'nom' => $cooperative->nom,
                    'numero_autorisation' => $cooperative->numero_autorisation,
                    'secteur_activite' => $cooperative->secteur_activite,
                    'localisation' => trim(($cooperative->commune ?? '') . ', ' . ($cooperative->province ?? '')),
                    'display_text' => $cooperative->nom . 
                                   ($cooperative->numero_autorisation ? ' (N°' . $cooperative->numero_autorisation . ')' : '') .
                                   ($cooperative->secteur_activite ? ' - ' . $cooperative->secteur_activite : '')
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $formattedCooperatives,
                'message' => 'Coopératives récupérées avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des coopératives: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des coopératives',
                'data' => []
            ], 500);
        }
    }

    /**
     * Obtenir les types d'aide disponibles
     */
    public function getTypesAide(): JsonResponse
    {
        try {
            $types = Subvention::getTypesAideDisponibles();

            return response()->json([
                'success' => true,
                'data' => $types,
                'message' => 'Types d\'aide récupérés avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des types d\'aide: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des types d\'aide'
            ], 500);
        }
    }

    /**
     * Obtenir les sources de financement disponibles
     */
    public function getSourcesFinancement(): JsonResponse
    {
        try {
            $sources = Subvention::getSourcesDisponibles();

            return response()->json([
                'success' => true,
                'data' => $sources,
                'message' => 'Sources de financement récupérées avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des sources: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des sources'
            ], 500);
        }
    }
}