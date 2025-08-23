<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        echo "🚀 Démarrage du seeding de la base de données...\n";
        echo "=================================================\n\n";
        
        // L'ordre est important à cause des relations entre tables
        $this->call([
            // 1. Utilisateurs (pas de dépendances)
            UserSeeder::class,
            
            // 2. Éleveurs (pas de dépendances)
            EleveurSeeder::class,
            
            // 3. Coopératives (pas de dépendances)
            CooperativeSeeder::class,
            
            // 4. Animaux (dépend des éleveurs)
            AnimalSeeder::class,
            
            // 5. Relations éleveur-coopérative (dépend des éleveurs et coopératives)
            EleveurCooperativeSeeder::class,
            
            // 6. Subventions (dépend des éleveurs et coopératives)
            SubventionSeeder::class,
        ]);
        
        echo "\n=================================================\n";
        echo "✅ Seeding terminé avec succès !\n";
        echo "🔗 La base de données est maintenant prête pour l'application ORMVA.\n";
    }
}