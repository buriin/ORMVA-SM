<?php

namespace Database\Seeders;

use App\Models\Eleveur;
use App\Models\Cooperative;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class EleveurCooperativeSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create();
        
        $eleveurs = Eleveur::all();
        $cooperatives = Cooperative::all();
        
        if ($eleveurs->isEmpty()) {
            echo "❌ Aucun éleveur trouvé. Veuillez exécuter EleveurSeeder d'abord.\n";
            return;
        }
        
        if ($cooperatives->isEmpty()) {
            echo "❌ Aucune coopérative trouvée. Veuillez exécuter CooperativeSeeder d'abord.\n";
            return;
        }
        
        $relations = [];
        $totalRelations = 0;
        
        foreach ($eleveurs as $eleveur) {
            // 70% des éleveurs appartiennent à au moins une coopérative
            if ($faker->boolean(70)) {
                // Un éleveur peut appartenir à 1-3 coopératives
                $nombreCooperatives = $faker->numberBetween(1, 3);
                $cooperativesChoisies = $cooperatives->random($nombreCooperatives);
                
                foreach ($cooperativesChoisies as $cooperative) {
                    $relationKey = $eleveur->id . '-' . $cooperative->id;
                    
                    // Éviter les doublons
                    if (!in_array($relationKey, $relations)) {
                        DB::table('eleveur_cooperative')->insert([
                            'eleveur_id' => $eleveur->id,
                            'cooperative_id' => $cooperative->id,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                        
                        $relations[] = $relationKey;
                        $totalRelations++;
                    }
                }
            }
        }
        
        echo "✅ {$totalRelations} relations éleveur-coopérative créées\n";
        
        // Statistiques
        $eleveursAvecCoop = DB::table('eleveur_cooperative')
            ->distinct('eleveur_id')
            ->count();
            
        $cooperativesAvecEleveurs = DB::table('eleveur_cooperative')
            ->distinct('cooperative_id')
            ->count();
            
        echo "📊 Statistiques :\n";
        echo "   - Éleveurs membres d'au moins une coopérative: {$eleveursAvecCoop}\n";
        echo "   - Coopératives avec au moins un membre: {$cooperativesAvecEleveurs}\n";
    }
}