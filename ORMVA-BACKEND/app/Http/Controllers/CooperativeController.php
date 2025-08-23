<?php

namespace App\Http\Controllers;

use App\Models\Cooperative;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Illuminate\Routing\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class CooperativeController extends Controller
{
    /**
     * Afficher la liste des coopératives
     */
    public function index(Request $request): JsonResponse
    {
        try {
            Log::info('Récupération des coopératives', [
                'params' => $request->all()
            ]);

            $query = Cooperative::query();

            // Filtres de recherche
            $search = $request->input('search');
            if (!empty($search)) {
                $query->where(function($q) use ($search) {
                    $q->where('nom', 'like', "%{$search}%")
                      ->orWhere('responsable', 'like', "%{$search}%")
                      ->orWhere('telephone', 'like', "%{$search}%")
                      ->orWhere('commune', 'like', "%{$search}%")
                      ->orWhere('province', 'like', "%{$search}%");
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

            // Pagination corrigée
            $perPage = (int) $request->input('per_page', 1000);
            $cooperatives = $query->withCount(['eleveurs'])
                                ->orderBy('nom')
                                ->paginate($perPage);

            Log::info('Coopératives récupérées', [
                'count' => $cooperatives->count(),
                'total' => $cooperatives->total()
            ]);

            // Format de réponse corrigé pour la pagination
            return response()->json([
                'success' => true,
                'data' => $cooperatives->items(),
                'pagination' => [
                    'current_page' => $cooperatives->currentPage(),
                    'last_page' => $cooperatives->lastPage(),
                    'per_page' => $cooperatives->perPage(),
                    'total' => $cooperatives->total(),
                    'from' => $cooperatives->firstItem(),
                    'to' => $cooperatives->lastItem()
                ],
                'message' => 'Liste des coopératives récupérée avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération des coopératives', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des coopératives',
                'error' => config('app.debug') ? $e->getMessage() : 'Erreur interne'
            ], 500);
        }
    }

    /**
     * Afficher une coopérative spécifique
     */
    public function show(int $id): JsonResponse
    {
        try {
            Log::info("Récupération de la coopérative ID: {$id}");

            $cooperative = Cooperative::withCount(['eleveurs'])->find($id);

            if (!$cooperative) {
                Log::warning("Coopérative non trouvée ID: {$id}");
                return response()->json([
                    'success' => false,
                    'message' => 'Coopérative non trouvée'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $cooperative,
                'message' => 'Coopérative récupérée avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error("Erreur lors de la récupération de la coopérative ID: {$id}", [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de la coopérative',
                'error' => config('app.debug') ? $e->getMessage() : 'Erreur interne'
            ], 500);
        }
    }

    /**
     * Créer une nouvelle coopérative
     */
    public function store(Request $request): JsonResponse
    {
        try {
            Log::info('Tentative de création de coopérative', [
                'data' => $request->except(['password', 'mot_de_passe'])
            ]);

            // Validation avec messages personnalisés
            $validator = Validator::make($request->all(), [
                'nom' => 'required|string|max:150|unique:cooperatives,nom',
                'responsable' => 'required|string|max:150',
                'telephone' => 'required|string|max:20',
                'adresse' => 'nullable|string|max:255',
                'commune' => 'nullable|string|max:100',
                'province' => 'nullable|string|max:100',
                'date_creation' => 'required|date|before_or_equal:today',
            ], [
                'nom.required' => 'Le nom de la coopérative est obligatoire',
                'nom.unique' => 'Une coopérative avec ce nom existe déjà',
                'nom.max' => 'Le nom ne peut pas dépasser 150 caractères',
                'responsable.required' => 'Le nom du responsable est obligatoire',
                'responsable.max' => 'Le nom du responsable ne peut pas dépasser 150 caractères',
                'telephone.required' => 'Le téléphone est obligatoire',
                'telephone.max' => 'Le téléphone ne peut pas dépasser 20 caractères',
                'adresse.max' => 'L\'adresse ne peut pas dépasser 255 caractères',
                'commune.max' => 'La commune ne peut pas dépasser 100 caractères',
                'province.max' => 'La province ne peut pas dépasser 100 caractères',
                'date_creation.required' => 'La date de création est obligatoire',
                'date_creation.date' => 'La date de création doit être une date valide',
                'date_creation.before_or_equal' => 'La date de création ne peut pas être dans le futur'
            ]);

            if ($validator->fails()) {
                Log::warning('Validation échouée pour la création de coopérative', [
                    'errors' => $validator->errors()->toArray()
                ]);
                
                return response()->json([
                    'success' => false,
                    'message' => 'Données de validation invalides',
                    'errors' => $validator->errors()
                ], 422);
            }

            $validated = $validator->validated();

            // Transaction pour assurer la cohérence
            $cooperative = DB::transaction(function () use ($validated) {
                return Cooperative::create([
                    'nom' => trim($validated['nom']),
                    'responsable' => trim($validated['responsable']),
                    'telephone' => trim($validated['telephone']),
                    'adresse' => !empty($validated['adresse']) ? trim($validated['adresse']) : null,
                    'commune' => !empty($validated['commune']) ? trim($validated['commune']) : null,
                    'province' => !empty($validated['province']) ? trim($validated['province']) : null,
                    'date_creation' => $validated['date_creation'],
                    'date_enregistrement' => now(),
                ]);
            });

            // Charger le compteur de membres
            $cooperative->loadCount(['eleveurs']);

            Log::info('Coopérative créée avec succès', [
                'id' => $cooperative->id,
                'nom' => $cooperative->nom
            ]);

            return response()->json([
                'success' => true,
                'data' => $cooperative,
                'message' => 'Coopérative créée avec succès'
            ], 201);

        } catch (\Illuminate\Database\QueryException $e) {
            Log::error('Erreur base de données lors de la création de coopérative', [
                'error' => $e->getMessage(),
                'code' => $e->getCode(),
                'sql' => $e->getSql() ?? 'N/A'
            ]);

            // Gestion des erreurs de contrainte unique
            if ($e->getCode() === '23000') {
                return response()->json([
                    'success' => false,
                    'message' => 'Une coopérative avec ce nom existe déjà',
                    'errors' => [
                        'nom' => ['Une coopérative avec ce nom existe déjà']
                    ]
                ], 422);
            }

            return response()->json([
                'success' => false,
                'message' => 'Erreur de base de données lors de la création',
                'error' => config('app.debug') ? $e->getMessage() : 'Erreur interne'
            ], 500);

        } catch (\Exception $e) {
            Log::error('Erreur générale lors de la création de coopérative', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'request_data' => $request->except(['password', 'mot_de_passe'])
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de la coopérative',
                'error' => config('app.debug') ? $e->getMessage() : 'Erreur interne'
            ], 500);
        }
    }

    /**
     * Mettre à jour une coopérative
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            Log::info("Tentative de mise à jour de la coopérative ID: {$id}", [
                'data' => $request->except(['password', 'mot_de_passe'])
            ]);

            $cooperative = Cooperative::find($id);

            if (!$cooperative) {
                Log::warning("Coopérative non trouvée pour mise à jour ID: {$id}");
                return response()->json([
                    'success' => false,
                    'message' => 'Coopérative non trouvée'
                ], 404);
            }

            // Validation avec vérification d'unicité excluant l'enregistrement actuel
            $validator = Validator::make($request->all(), [
                'nom' => "required|string|max:150|unique:cooperatives,nom,{$id}",
                'responsable' => 'required|string|max:150',
                'telephone' => 'required|string|max:20',
                'adresse' => 'nullable|string|max:255',
                'commune' => 'nullable|string|max:100',
                'province' => 'nullable|string|max:100',
                'date_creation' => 'required|date|before_or_equal:today',
            ], [
                'nom.required' => 'Le nom de la coopérative est obligatoire',
                'nom.unique' => 'Une autre coopérative avec ce nom existe déjà',
                'responsable.required' => 'Le nom du responsable est obligatoire',
                'telephone.required' => 'Le téléphone est obligatoire',
                'date_creation.required' => 'La date de création est obligatoire',
                'date_creation.before_or_equal' => 'La date de création ne peut pas être dans le futur'
            ]);

            if ($validator->fails()) {
                Log::warning("Validation échouée pour la mise à jour de coopérative ID: {$id}", [
                    'errors' => $validator->errors()->toArray()
                ]);
                
                return response()->json([
                    'success' => false,
                    'message' => 'Données de validation invalides',
                    'errors' => $validator->errors()
                ], 422);
            }

            $validated = $validator->validated();

            // Transaction pour la mise à jour
            DB::transaction(function () use ($cooperative, $validated) {
                $cooperative->update([
                    'nom' => trim($validated['nom']),
                    'responsable' => trim($validated['responsable']),
                    'telephone' => trim($validated['telephone']),
                    'adresse' => !empty($validated['adresse']) ? trim($validated['adresse']) : null,
                    'commune' => !empty($validated['commune']) ? trim($validated['commune']) : null,
                    'province' => !empty($validated['province']) ? trim($validated['province']) : null,
                    'date_creation' => $validated['date_creation'],
                ]);
            });

            $cooperative->loadCount(['eleveurs']);

            Log::info("Coopérative mise à jour avec succès ID: {$id}");

            return response()->json([
                'success' => true,
                'data' => $cooperative,
                'message' => 'Coopérative mise à jour avec succès'
            ]);

        } catch (\Illuminate\Database\QueryException $e) {
            Log::error("Erreur base de données lors de la mise à jour de coopérative ID: {$id}", [
                'error' => $e->getMessage(),
                'code' => $e->getCode()
            ]);

            if ($e->getCode() === '23000') {
                return response()->json([
                    'success' => false,
                    'message' => 'Une autre coopérative avec ce nom existe déjà',
                    'errors' => [
                        'nom' => ['Une autre coopérative avec ce nom existe déjà']
                    ]
                ], 422);
            }

            return response()->json([
                'success' => false,
                'message' => 'Erreur de base de données lors de la mise à jour',
                'error' => config('app.debug') ? $e->getMessage() : 'Erreur interne'
            ], 500);

        } catch (\Exception $e) {
            Log::error("Erreur générale lors de la mise à jour de coopérative ID: {$id}", [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de la coopérative',
                'error' => config('app.debug') ? $e->getMessage() : 'Erreur interne'
            ], 500);
        }
    }

 /**
 * Supprimer une coopérative et ses relations
 */
   public function destroy(int $id): JsonResponse
  {
    try {
        Log::info("Tentative de suppression de la coopérative ID: {$id}");

        $cooperative = Cooperative::find($id);

        if (!$cooperative) {
            Log::warning("Coopérative non trouvée pour suppression ID: {$id}");
            return response()->json([
                'success' => false,
                'message' => 'Coopérative non trouvée'
            ], 404);
        }

        // Compter les éléments liés avant suppression (pour les logs)
        $eleveursCount = $cooperative->eleveurs()->count();
        $subventionsCount = $cooperative->subventions()->count();

        Log::info("Éléments liés à la coopérative ID: {$id}", [
            'eleveurs_count' => $eleveursCount,
            'subventions_count' => $subventionsCount
        ]);

        // Transaction pour la suppression en cascade
        DB::transaction(function () use ($cooperative, $eleveursCount, $subventionsCount) {
            // Supprimer les subventions liées à la coopérative
            if ($subventionsCount > 0) {
                $cooperative->subventions()->delete();
                Log::info("Suppression de {$subventionsCount} subvention(s) liée(s)");
            }

            // Supprimer les éleveurs liés à la coopérative
            if ($eleveursCount > 0) {
                $cooperative->eleveurs()->delete();
                Log::info("Suppression de {$eleveursCount} éleveur(s) lié(s)");
            }

            // Supprimer la coopérative
            $cooperative->delete();
        });

        $message = "Coopérative supprimée avec succès";
        if ($eleveursCount > 0 || $subventionsCount > 0) {
            $details = [];
            if ($eleveursCount > 0) {
                $details[] = "{$eleveursCount} éleveur(s)";
            }
            if ($subventionsCount > 0) {
                $details[] = "{$subventionsCount} subvention(s)";
            }
            $message .= " ainsi que " . implode(' et ', $details) . " associé(s)";
        }

        Log::info("Coopérative et éléments liés supprimés avec succès ID: {$id}", [
            'eleveurs_supprimes' => $eleveursCount,
            'subventions_supprimees' => $subventionsCount
        ]);

        return response()->json([
            'success' => true,
            'message' => $message,
            'deleted_items' => [
                'eleveurs' => $eleveursCount,
                'subventions' => $subventionsCount
            ]
        ]);

    } catch (\Exception $e) {
        Log::error("Erreur lors de la suppression de la coopérative ID: {$id}", [
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString()
        ]);
        
        return response()->json([
            'success' => false,
            'message' => 'Erreur lors de la suppression de la coopérative',
            'error' => config('app.debug') ? $e->getMessage() : 'Erreur interne'
        ], 500);
    }
  }
}