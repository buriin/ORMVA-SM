<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\EleveurController;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\CooperativeController;
use App\Http\Controllers\SubventionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\StatistiqueController;
use App\Http\Controllers\CooperativeMembresController;

/*
|--------------------------------------------------------------------------
| API Routes pour Laravel 12
|--------------------------------------------------------------------------
*/

// ============================================================================
// ROUTES PUBLIQUES (sans authentification)
// ============================================================================

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'message' => 'API système élevage fonctionnelle',
        'timestamp' => now(),
        'laravel_version' => app()->version(),
    ]);
});

// Authentification
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/login-remember', [AuthController::class, 'loginWithRememberToken']);
});

// ============================================================================
// ROUTES PROTÉGÉES (avec authentification Sanctum)
// ============================================================================

Route::middleware('auth:sanctum')->group(function () {
    
    // Routes d'authentification authentifiées
    Route::prefix('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/verify-token', [AuthController::class, 'verifyToken']);
        Route::post('/change-password', [AuthController::class, 'changePassword']);
        Route::post('/refresh-token', [AuthController::class, 'refreshToken']);
    });

    // ============================================================================
    // DASHBOARD (tous les utilisateurs authentifiés)
    // ============================================================================
    Route::prefix('dashboard')->group(function () {
        Route::get('/stats', [DashboardController::class, 'getStats']);
        Route::get('/overview', [DashboardController::class, 'getOverview']);
        Route::get('/chart-data', [DashboardController::class, 'getChartData']);
        Route::get('/alerts', [DashboardController::class, 'getAlerts']);
    });

    // ============================================================================
    // UTILISATEURS (Admin uniquement)
    // ============================================================================
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('users', UserController::class);
        Route::prefix('users')->group(function () {
            Route::get('/statistics', [UserController::class, 'statistics']);
            Route::get('/roles', [UserController::class, 'getRoles']);
            Route::get('/search', [UserController::class, 'search']);
            Route::patch('/{id}/status', [UserController::class, 'changeStatus']);
        });
    });

    // ============================================================================
    // ÉLEVEURS (Admin + Agent Élevage + Agent Coopérative en lecture)
    // ============================================================================
    
    // Accès complet (Admin + Agent Élevage)
    Route::middleware('role:admin,agent_elevage')->group(function () {
        Route::apiResource('eleveurs', EleveurController::class)->except(['destroy']);
        Route::prefix('eleveurs')->group(function () {
            Route::get('/statistics', [EleveurController::class, 'statistics']);
            Route::get('/communes', [EleveurController::class, 'getCommunes']);
            Route::get('/provinces', [EleveurController::class, 'getProvinces']);
            Route::post('/{id}/cooperatives', [EleveurController::class, 'attachCooperative']);
            Route::delete('/{id}/cooperatives/{cooperativeId}', [EleveurController::class, 'detachCooperative']);
        });
    });

    // Accès en lecture pour Agent Coopérative (pour subventions)
    Route::middleware('role:admin,agent_elevage,agent_cooperative')->group(function () {
        Route::prefix('eleveurs')->group(function () {
            Route::get('/', [EleveurController::class, 'index']); // Liste des éleveurs
            Route::get('/search', [EleveurController::class, 'search']); // Recherche éleveurs
            Route::get('/{id}', [EleveurController::class, 'show']); // Détails éleveur
        });
    });

    Route::middleware('role:admin,agent_elevage')->group(function () {
        Route::delete('/eleveurs/{eleveur}', [EleveurController::class, 'destroy']);
    });

    // ============================================================================
    // ANIMAUX (Admin + Agent Élevage)
    // ============================================================================
    Route::middleware('role:admin,agent_elevage')->group(function () {
        Route::apiResource('animaux', AnimalController::class)->except(['destroy']);
        Route::prefix('animaux')->group(function () {
            Route::get('/statistics', [AnimalController::class, 'statistics']);
            Route::get('/especes', [AnimalController::class, 'getEspeces']);
            Route::get('/especes/{espece}/races', [AnimalController::class, 'getRacesByEspece']);
            Route::get('/eleveur/{eleveurId}', [AnimalController::class, 'getByEleveur']);
        });
    });

    Route::middleware('role:admin,agent_elevage')->group(function () {
        Route::delete('/animaux/{animal}', [AnimalController::class, 'destroy']);
    });

    // ============================================================================
    // COOPÉRATIVES (Admin + Agent Coopérative)
    // ============================================================================
    Route::middleware('role:admin,agent_cooperative')->group(function () {
        Route::apiResource('cooperatives', CooperativeController::class)->except(['destroy']);
        Route::prefix('cooperatives')->group(function () {
            Route::get('/statistics', [CooperativeController::class, 'statistics']);
            Route::get('/types', [CooperativeController::class, 'getTypes']);
            Route::get('/secteurs', [CooperativeController::class, 'getSecteurs']);
            Route::get('/provinces', [CooperativeController::class, 'getProvinces']);
            Route::get('/search', [CooperativeController::class, 'search']);
            Route::get('/{id}/eleveurs', [CooperativeController::class, 'getEleveurs']);
        });
    });


    Route::middleware('role:admin,agent_cooperative')->group(function () {
        Route::delete('/cooperatives/{cooperative}', [CooperativeController::class, 'destroy']);
    });

    // ============================================================================
    // SUBVENTIONS (Admin + Agent Coopérative)
    // ============================================================================
    Route::middleware('role:admin,agent_cooperative')->group(function () {
        Route::apiResource('subventions', SubventionController::class)->except(['destroy']);
        Route::prefix('subventions')->group(function () {
            Route::get('/statistics', [SubventionController::class, 'statistics']);
            Route::get('/reports', [SubventionController::class, 'reports']);
            Route::get('/types-aide', [SubventionController::class, 'getTypesAide']);
            Route::get('/sources-financement', [SubventionController::class, 'getSourcesFinancement']);
            Route::get('/beneficiaires/eleveurs', [SubventionController::class, 'getBeneficiairesEleveurs']);
            Route::get('/beneficiaires/cooperatives', [SubventionController::class, 'getBeneficiairesCooperatives']);
            Route::get('/search', [SubventionController::class, 'search']);
            Route::get('/{id}/check-expired', [SubventionController::class, 'checkExpired']);
            Route::post('/{id}/assign-eleveur', [SubventionController::class, 'assignToEleveur']);
            Route::post('/{id}/assign-cooperative', [SubventionController::class, 'assignToCooperative']);
        });
    });

    
    Route::middleware('role:admin,agent_cooperative')->group(function () {
        Route::delete('/subventions/{subvention}', [SubventionController::class, 'destroy']);
    });

    // ============================================================================
    // ROUTES GÉNÉRALES (tous les utilisateurs authentifiés)
    // ============================================================================
    
    // Profil utilisateur
    Route::get('/profile', function (Request $request) {
        return response()->json([
            'success' => true,
            'data' => $request->user()->only([
                'id', 'nom_utilisateur', 'agent_nom', 'role', 'email', 'telephone'
            ])
        ]);
    });

    // Statistiques globales en lecture seule
    Route::get('/stats/global', function () {
        try {
            return response()->json([
                'success' => true,
                'data' => [
                    'eleveurs' => \App\Models\Eleveur::count(),
                    'animaux' => \App\Models\Animal::sum('nombre') ?? 0,
                    'cooperatives' => \App\Models\Cooperative::count(),
                    'subventions' => \App\Models\Subvention::count(),
                    'last_updated' => now(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la récupération des statistiques'
            ], 500);
        }
    });

    // Informations système
    Route::get('/system/info', function () {
        return response()->json([
            'success' => true,
            'data' => [
                'version' => '1.0.0',
                'environment' => app()->environment(),
                'timezone' => config('app.timezone'),
                'locale' => app()->getLocale(),
                'laravel_version' => app()->version(),
                'php_version' => PHP_VERSION,
            ]
        ]);
    });

    // Groupe de routes pour les statistiques avec middleware d'authentification
Route::middleware(['auth:sanctum'])->prefix('statistiques')->group(function () {
    
    // ===============================
    // ROUTES PRINCIPALES SYNCHRONISÉES AVEC RapportsSection
    // ===============================
    
    // Vue d'ensemble - Admin seulement
    Route::get('/overview', [StatistiqueController::class, 'overview'])
        ->middleware('role:admin')
        ->name('statistiques.overview');
    
    // Statistiques Éleveurs - Admin et Agent Élevage
    Route::get('/eleveurs', [StatistiqueController::class, 'eleveurs'])
        ->middleware('role:admin,agent_elevage')
        ->name('statistiques.eleveurs');
    
    // Statistiques Cheptel - Admin et Agent Élevage
    Route::get('/cheptel', [StatistiqueController::class, 'cheptel'])
        ->middleware('role:admin,agent_elevage')
        ->name('statistiques.cheptel');
    
    // Statistiques Coopératives - Admin et Agent Coopératives
    Route::get('/cooperatives', [StatistiqueController::class, 'cooperatives'])
        ->middleware('role:admin,agent_cooperative')
        ->name('statistiques.cooperatives');
    
    // Statistiques Subventions - Admin et Agent Coopératives
    Route::get('/subventions', [StatistiqueController::class, 'subventions'])
        ->middleware('role:admin,agent_cooperative')
        ->name('statistiques.subventions');
    
    // ===============================
    // NOUVELLES ROUTES SYNCHRONISÉES AVEC RapportsSection
    // ===============================
    
    // Aides attribuées (pour agent_cooperative) - NOUVEAU
    Route::get('/aides-attribuees', [StatistiqueController::class, 'aidesAttribuees'])
        ->middleware('role:admin,agent_cooperative')
        ->name('statistiques.aides-attribuees');
    
    // Aides par bénéficiaire (pour agent_cooperative) - NOUVEAU
    Route::get('/aides-par-beneficiaire', [StatistiqueController::class, 'aidesParBeneficiaire'])
        ->middleware('role:admin,agent_cooperative')
        ->name('statistiques.aides-par-beneficiaire');
    
    // Aides par zone - Agent Coopératives (existant, amélioré)
    Route::get('/aides-par-zone', [StatistiqueController::class, 'aidesParZone'])
        ->middleware('role:admin,agent_cooperative')
        ->name('statistiques.aides-par-zone');
    
    // ===============================
    // ROUTES D'EXPORT SYNCHRONISÉES
    // ===============================
    
    // Export Vue d'ensemble
    Route::get('/export/overview', [StatistiqueController::class, 'exportReport'])
        ->defaults('reportType', 'overview')
        ->middleware('role:admin')
        ->name('statistiques.export.overview');
    
    // Export Éleveurs
    Route::get('/export/eleveurs', [StatistiqueController::class, 'exportReport'])
        ->defaults('reportType', 'eleveurs')
        ->middleware('role:admin,agent_elevage')
        ->name('statistiques.export.eleveurs');
    
    // Export Cheptel
    Route::get('/export/cheptel', [StatistiqueController::class, 'exportReport'])
        ->defaults('reportType', 'cheptel')
        ->middleware('role:admin,agent_elevage')
        ->name('statistiques.export.cheptel');
    
    // Export Coopératives
    Route::get('/export/cooperatives', [StatistiqueController::class, 'exportReport'])
        ->defaults('reportType', 'cooperatives')
        ->middleware('role:admin,agent_cooperative')
        ->name('statistiques.export.cooperatives');
    
    // Export Subventions
    Route::get('/export/subventions', [StatistiqueController::class, 'exportReport'])
        ->defaults('reportType', 'subventions')
        ->middleware('role:admin,agent_cooperative')
        ->name('statistiques.export.subventions');
    
    // Export Aides attribuées - NOUVEAU
    Route::get('/export/aides-attribuees', [StatistiqueController::class, 'exportReport'])
        ->defaults('reportType', 'aides-attribuees')
        ->middleware('role:admin,agent_cooperative')
        ->name('statistiques.export.aides-attribuees');
    
    // Export Aides par bénéficiaire - NOUVEAU
    Route::get('/export/aides-par-beneficiaire', [StatistiqueController::class, 'exportReport'])
        ->defaults('reportType', 'aides-par-beneficiaire')
        ->middleware('role:admin,agent_cooperative')
        ->name('statistiques.export.aides-par-beneficiaire');
    
    // Export Aides par zone
    Route::get('/export/aides-par-zone', [StatistiqueController::class, 'exportReport'])
        ->defaults('reportType', 'aides-par-zone')
        ->middleware('role:admin,agent_cooperative')
        ->name('statistiques.export.aides-par-zone');
    
});
// Nouvelles routes pour récupérer les options disponibles
Route::middleware(['auth:sanctum'])->group(function () {
    
    // Options pour les formulaires de rapport
    Route::prefix('statistiques/options')->group(function () {
        
        // Provinces pour éleveurs ou coopératives
        Route::get('/provinces', [StatistiqueController::class, 'getProvinces']);
        
        // Communes pour éleveurs ou coopératives (avec filtrage par province optionnel)
        Route::get('/communes', [StatistiqueController::class, 'getCommunes']);
        
        // Sources de financement pour subventions
        Route::get('/sources', [StatistiqueController::class, 'getSources']);
        
        // Types d'aide pour subventions
        Route::get('/types', [StatistiqueController::class, 'getTypes']);
        
        // Années disponibles pour subventions
        Route::get('/annees', [StatistiqueController::class, 'getAnnees']);
        
        // Espèces pour cheptel
        Route::get('/especes', [StatistiqueController::class, 'getEspeces']);
        
        // Races pour cheptel (avec filtrage par espèce optionnel)
        Route::get('/races', [StatistiqueController::class, 'getRaces']);
    });
    
    // NOUVELLES ROUTES pour les exports détaillés
    Route::post('/statistiques/export/{reportType}', [StatistiqueController::class, 'exportReportWithDetails'])
        ->name('statistiques.export.details');
    
    // Route pour export résumé seulement
    Route::post('/statistiques/export-summary/{reportType}', [StatistiqueController::class, 'exportSummaryReport'])
        ->name('statistiques.export.summary');
    
    // Route existante mise à jour (pour compatibilité)
    Route::post('/statistiques/export-report/{reportType}', [StatistiqueController::class, 'exportReport'])
        ->name('statistiques.export.legacy');
});

    // ============================================================================
    // GESTION DES MEMBRES DES COOPÉRATIVES
    // ============================================================================
    Route::prefix('cooperatives/{cooperative_id}')->group(function () {
        // Obtenir les membres d'une coopérative
        Route::get('/membres', [CooperativeMembresController::class, 'getMembres']);
        
        // Obtenir les éleveurs disponibles (non membres)
        Route::get('/eleveurs-disponibles', [CooperativeMembresController::class, 'getEleveursDisponibles']);
        
        // Ajouter un membre à la coopérative
        Route::post('/membres', [CooperativeMembresController::class, 'ajouterMembre']);
        
        // Retirer un membre de la coopérative
        Route::delete('/membres/{eleveur_id}', [CooperativeMembresController::class, 'retirerMembre']);
        
        // Obtenir les statistiques des membres
        Route::get('/membres/statistiques', [CooperativeMembresController::class, 'getStatistiques']);
    });
});

// ============================================================================
// FALLBACK pour les routes non trouvées
// ============================================================================
Route::fallback(function () {
    return response()->json([
        'success' => false,
        'message' => 'Endpoint non trouvé',
        'available_endpoints' => [
            'health' => 'GET /api/health',
            'login' => 'POST /api/auth/login',
            'dashboard' => 'GET /api/dashboard/stats (auth required)',
        ]
    ], 404);
});