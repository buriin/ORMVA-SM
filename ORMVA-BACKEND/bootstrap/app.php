<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Enregistrer le middleware role pour Laravel 12
        $middleware->alias([
            'role' => \App\Http\Middleware\RoleMiddleware::class,
        ]);
        
        // Configuration API sans CSRF
        $middleware->api([
            // PAS de EnsureFrontendRequestsAreStateful pour éviter CSRF
            \Illuminate\Routing\Middleware\SubstituteBindings::class,
        ]);
        
        // Exclure les routes API de la vérification CSRF
        $middleware->validateCsrfTokens(except: [
            'api/*',
            'sanctum/*'
        ]);
        
        // Configuration CORS
        $middleware->append([
            \Illuminate\Http\Middleware\HandleCors::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Gestion des exceptions API
        $exceptions->render(function (Throwable $e, Request $request) {
            if ($request->is('api/*')) {
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage(),
                    'error' => get_class($e),
                ], 500);
            }
        });
    })->create();