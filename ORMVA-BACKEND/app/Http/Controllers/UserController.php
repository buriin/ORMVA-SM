<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;

class UserController extends Controller
{
    /**
     * Afficher la liste des utilisateurs
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            Log::info('🔍 Récupération des utilisateurs...');
            
            $query = User::query();

            // Filtres de recherche
            $search = $request->input('search');
            if (!empty($search)) {
                $query->where(function($q) use ($search) {
                    $q->where('nom_utilisateur', 'like', "%{$search}%")
                      ->orWhere('agent_nom', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%")
                      ->orWhere('telephone', 'like', "%{$search}%");
                });
            }

            // Filtre par rôle
            $role = $request->input('role');
            if (!empty($role)) {
                $query->where('role', $role);
            }

            // Récupérer TOUS les utilisateurs sans pagination pour simplifier
            $users = $query->select(['id', 'nom_utilisateur', 'agent_nom', 'role', 'email', 'telephone', 'created_at'])
                          ->orderBy('agent_nom')
                          ->get();

            Log::info("📊 Nombre d'utilisateurs trouvés: " . $users->count());
            Log::info("📊 Utilisateurs: " . $users->toJson());

            // Retourner directement le tableau d'utilisateurs
            return response()->json([
                'success' => true,
                'data' => $users->toArray(), // Convertir en tableau simple
                'message' => 'Liste des utilisateurs récupérée avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('❌ Erreur lors de la récupération des utilisateurs: ' . $e->getMessage());
            Log::error('❌ Stack trace: ' . $e->getTraceAsString());
            
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des utilisateurs: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher un utilisateur spécifique
     * 
     * @param int $id
     * @return JsonResponse
     */
    public function show(int $id): JsonResponse
    {
        try {
            $user = User::select(['id', 'nom_utilisateur', 'agent_nom', 'role', 'email', 'telephone', 'created_at'])
                       ->find($id);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non trouvé'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $user,
                'message' => 'Utilisateur récupéré avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération de l\'utilisateur: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération de l\'utilisateur'
            ], 500);
        }
    }

    /**
     * Créer un nouvel utilisateur
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        try {
            Log::info('➕ Création d\'un nouvel utilisateur');
            Log::info('📝 Données reçues: ' . json_encode($request->all()));

            $validated = $request->validate([
                'nom_utilisateur' => 'required|string|max:50|unique:utilisateurs',
                'agent_nom' => 'required|string|max:150',
                'role' => 'required|in:admin,agent_elevage,agent_cooperative',
                'email' => 'nullable|email|max:150|unique:utilisateurs',
                'telephone' => 'nullable|string|max:20',
                'mot_de_passe' => 'required|string|min:6',
            ]);

            $user = User::create([
                'nom_utilisateur' => $validated['nom_utilisateur'],
                'agent_nom' => $validated['agent_nom'],
                'role' => $validated['role'],
                'email' => $validated['email'],
                'telephone' => $validated['telephone'],
                'mot_de_passe' => Hash::make($validated['mot_de_passe']),
            ]);

            Log::info('✅ Utilisateur créé avec succès: ' . $user->id);

            return response()->json([
                'success' => true,
                'data' => $user->only(['id', 'nom_utilisateur', 'agent_nom', 'role', 'email', 'telephone']),
                'message' => 'Utilisateur créé avec succès'
            ], 201);

        } catch (ValidationException $e) {
            Log::warning('⚠️ Erreur de validation: ' . json_encode($e->errors()));
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('❌ Erreur lors de la création de l\'utilisateur: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la création de l\'utilisateur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Mettre à jour un utilisateur
     * 
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function update(Request $request, int $id): JsonResponse
    {
        try {
            Log::info("✏️ Mise à jour de l'utilisateur ID: $id");
            
            $user = User::find($id);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non trouvé'
                ], 404);
            }

            $validated = $request->validate([
                'nom_utilisateur' => 'required|string|max:50|unique:utilisateurs,nom_utilisateur,' . $id,
                'agent_nom' => 'required|string|max:150',
                'role' => 'required|in:admin,agent_elevage,agent_cooperative',
                'email' => 'nullable|email|max:150|unique:utilisateurs,email,' . $id,
                'telephone' => 'nullable|string|max:20',
                'mot_de_passe' => 'nullable|string|min:6',
            ]);

            $updateData = [
                'nom_utilisateur' => $validated['nom_utilisateur'],
                'agent_nom' => $validated['agent_nom'],
                'role' => $validated['role'],
                'email' => $validated['email'],
                'telephone' => $validated['telephone'],
            ];

            // Mettre à jour le mot de passe seulement s'il est fourni
            if (!empty($validated['mot_de_passe'])) {
                $updateData['mot_de_passe'] = Hash::make($validated['mot_de_passe']);
            }

            $user->update($updateData);
            
            Log::info('✅ Utilisateur mis à jour avec succès');

            return response()->json([
                'success' => true,
                'data' => $user->only(['id', 'nom_utilisateur', 'agent_nom', 'role', 'email', 'telephone']),
                'message' => 'Utilisateur mis à jour avec succès'
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('❌ Erreur lors de la mise à jour de l\'utilisateur: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la mise à jour de l\'utilisateur: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer un utilisateur
     * 
     * @param int $id
     * @return JsonResponse
     */
    public function destroy(int $id): JsonResponse
    {
        try {
            Log::info("🗑️ Suppression de l'utilisateur ID: $id");
            
            $user = User::find($id);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non trouvé'
                ], 404);
            }

            // Empêcher la suppression du dernier administrateur
            if ($user->role === 'admin' && User::where('role', 'admin')->count() <= 1) {
                return response()->json([
                    'success' => false,
                    'message' => 'Impossible de supprimer le dernier administrateur'
                ], 400);
            }

            // Supprimer tous les tokens de l'utilisateur
            if (method_exists($user, 'tokens')) {
                $user->tokens()->delete();
            }
            
            $user->delete();
            
            Log::info('✅ Utilisateur supprimé avec succès');

            return response()->json([
                'success' => true,
                'message' => 'Utilisateur supprimé avec succès'
            ]);

        } catch (\Exception $e) {
            Log::error('❌ Erreur lors de la suppression de l\'utilisateur: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression de l\'utilisateur: ' . $e->getMessage()
            ], 500);
        }
    }
}