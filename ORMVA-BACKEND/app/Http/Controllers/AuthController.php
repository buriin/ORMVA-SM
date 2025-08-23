<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Routing\Controller;
use Illuminate\Http\JsonResponse;

class AuthController extends Controller
{
    /**
     * Connexion utilisateur
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function login(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'identifiant' => 'required|string',
                'mot_de_passe' => 'required|string',
                'remember_me' => 'boolean',
            ]);

            // Chercher l'utilisateur par nom d'utilisateur ou email
            $user = User::where('nom_utilisateur', $validated['identifiant'])
                       ->orWhere('email', $validated['identifiant'])
                       ->first();

            if (!$user || !Hash::check($validated['mot_de_passe'], $user->mot_de_passe)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Identifiants incorrects.'
                ], 401);
            }

            // Vérifier si l'utilisateur est actif
            if (isset($user->active) && !$user->active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Compte désactivé. Contactez l\'administrateur.'
                ], 403);
            }

            // Supprimer les anciens tokens
            $user->tokens()->delete();

            // Créer un nouveau token
            $tokenName = 'auth-token';
            $token = $user->createToken($tokenName)->plainTextToken;

            // Gestion du remember token
            if ($validated['remember_me'] ?? false) {
                $rememberToken = Str::random(60);
                $user->remember_token = $rememberToken;
                $user->save();
                
                Log::info('Remember token généré pour l\'utilisateur: ' . $user->nom_utilisateur);
            } else {
                $user->remember_token = null;
                $user->save();
            }

            // Mettre à jour le last_login_at si la colonne existe
            if ($user->hasAttribute('last_login_at')) {
                $user->update(['last_login_at' => now()]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Connexion réussie',
                'user' => [
                    'id' => $user->id,
                    'nom_utilisateur' => $user->nom_utilisateur,
                    'agent_nom' => $user->agent_nom,
                    'role' => $user->role,
                    'email' => $user->email,
                    'telephone' => $user->telephone,
                ],
                'token' => $token,
                'remember_me' => $validated['remember_me'] ?? false
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la connexion: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur interne du serveur'
            ], 500);
        }
    }

    /**
     * Déconnexion utilisateur
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function logout(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            
            if ($user) {
                // Supprimer le token actuel
                $request->user()->currentAccessToken()->delete();
                
                // Supprimer le remember token
                $user->remember_token = null;
                $user->save();
            }

            return response()->json([
                'success' => true,
                'message' => 'Déconnexion réussie'
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la déconnexion: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la déconnexion'
            ], 500);
        }
    }

    /**
     * Obtenir les informations de l'utilisateur connecté
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function me(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Utilisateur non authentifié'
                ], 401);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'user' => [
                        'id' => $user->id,
                        'nom_utilisateur' => $user->nom_utilisateur,
                        'agent_nom' => $user->agent_nom,
                        'role' => $user->role,
                        'email' => $user->email,
                        'telephone' => $user->telephone,
                        'active' => $user->active ?? true,
                        'last_login_at' => $user->last_login_at ?? null,
                    ]
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la récupération de l\'utilisateur: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des données utilisateur'
            ], 500);
        }
    }

    /**
     * Vérifier la validité du token
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function verifyToken(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Token invalide'
                ], 401);
            }

            return response()->json([
                'success' => true,
                'message' => 'Token valide',
                'user' => [
                    'id' => $user->id,
                    'nom_utilisateur' => $user->nom_utilisateur,
                    'agent_nom' => $user->agent_nom,
                    'role' => $user->role,
                    'email' => $user->email,
                    'telephone' => $user->telephone,
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la vérification du token: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Token invalide'
            ], 401);
        }
    }

    /**
     * Connexion automatique avec remember token
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function loginWithRememberToken(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'remember_token' => 'required|string',
                'identifiant' => 'required|string',
            ]);

            $user = User::where('remember_token', $validated['remember_token'])
                       ->where(function($query) use ($validated) {
                           $query->where('nom_utilisateur', $validated['identifiant'])
                                 ->orWhere('email', $validated['identifiant']);
                       })
                       ->first();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'Token de souvenir invalide'
                ], 401);
            }

            // Vérifier si l'utilisateur est actif
            if (isset($user->active) && !$user->active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Compte désactivé'
                ], 403);
            }

            // Supprimer les anciens tokens
            $user->tokens()->delete();

            // Créer un nouveau token
            $token = $user->createToken('auth-token')->plainTextToken;

            // Mettre à jour le last_login_at
            if ($user->hasAttribute('last_login_at')) {
                $user->update(['last_login_at' => now()]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Connexion automatique réussie',
                'user' => [
                    'id' => $user->id,
                    'nom_utilisateur' => $user->nom_utilisateur,
                    'agent_nom' => $user->agent_nom,
                    'role' => $user->role,
                    'email' => $user->email,
                    'telephone' => $user->telephone,
                ],
                'token' => $token
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur lors de la connexion automatique: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur interne du serveur'
            ], 500);
        }
    }

    /**
     * Changer le mot de passe
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function changePassword(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'current_password' => 'required|string',
                'new_password' => 'required|string|min:6|confirmed',
            ]);

            $user = $request->user();

            if (!Hash::check($validated['current_password'], $user->mot_de_passe)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Mot de passe actuel incorrect'
                ], 400);
            }

            $user->update([
                'mot_de_passe' => Hash::make($validated['new_password'])
            ]);

            // Supprimer tous les tokens pour forcer une nouvelle connexion
            $user->tokens()->delete();

            return response()->json([
                'success' => true,
                'message' => 'Mot de passe modifié avec succès'
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Données invalides',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Erreur lors du changement de mot de passe: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du changement de mot de passe'
            ], 500);
        }
    }

    /**
     * Rafraîchir le token
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function refreshToken(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            
            // Supprimer le token actuel
            $request->user()->currentAccessToken()->delete();
            
            // Créer un nouveau token
            $token = $user->createToken('auth-token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Token rafraîchi avec succès',
                'token' => $token
            ]);

        } catch (\Exception $e) {
            Log::error('Erreur lors du rafraîchissement du token: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors du rafraîchissement du token'
            ], 500);
        }
    }
}