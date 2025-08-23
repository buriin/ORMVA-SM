<?php

namespace Database\Seeders;

use App\Models\Subvention;
use App\Models\Eleveur;
use App\Models\Cooperative;
use Illuminate\Database\Seeder;
use Faker\Factory as Faker;

class SubventionSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create();
        
        $eleveurs = Eleveur::all();
        $cooperatives = Cooperative::all();
        
        if ($eleveurs->isEmpty() && $cooperatives->isEmpty()) {
            echo "❌ Aucun éleveur ni coopérative trouvés. Veuillez exécuter les seeders correspondants d'abord.\n";
            return;
        }
        
        // Types d'aides disponibles
        $typesAides = [
            'Aide à l\'achat de reproducteurs',
            'Subvention alimentation du bétail',
            'Aide à la construction d\'étables',
            'Subvention matériel d\'élevage',
            'Aide vétérinaire et soins',
            'Subvention équipement laitier',
            'Aide amélioration génétique',
            'Subvention formation technique',
            'Aide modernisation exploitation',
            'Subvention développement coopératif'
        ];
        
        // Sources de financement
        $sources = [
            'Ministère de l\'Agriculture',
            'ORMVA Souss-Massa',
            'Fonds de Développement Rural',
            'Programme INDH',
            'Coopération Internationale',
            'Crédit Agricole du Maroc',
            'Fondation Mohammed V',
            'Initiative Nationale'
        ];
        
        $totalSubventions = 0;
        
        // Subventions pour éleveurs (60% du total)
        if (!$eleveurs->isEmpty()) {
            $nombreSubventionsEleveurs = 30;
            
            for ($i = 0; $i < $nombreSubventionsEleveurs; $i++) {
                $eleveur = $eleveurs->random();
                $typeAide = $faker->randomElement($typesAides);
                
                // Montants selon le type d'aide
                $montant = match(true) {
                    str_contains($typeAide, 'reproducteurs') => $faker->numberBetween(5000, 25000),
                    str_contains($typeAide, 'construction') => $faker->numberBetween(10000, 50000),
                    str_contains($typeAide, 'équipement') || str_contains($typeAide, 'matériel') => $faker->numberBetween(8000, 30000),
                    str_contains($typeAide, 'alimentation') => $faker->numberBetween(2000, 8000),
                    str_contains($typeAide, 'formation') => $faker->numberBetween(1000, 5000),
                    default => $faker->numberBetween(3000, 15000)
                };
                
                Subvention::create([
                    'beneficiaire_type' => 'eleveur',
                    'beneficiaire_id' => $eleveur->id,
                    'type_aide' => $typeAide,
                    'montant' => $montant,
                    'date_attribution' => $faker->dateTimeBetween('-2 years', 'now')->format('Y-m-d'),
                    'source' => $faker->randomElement($sources),
                    'description' => $faker->sentence(10),
                ]);
                
                $totalSubventions++;
            }
        }
        
        // Subventions pour coopératives (40% du total)
        if (!$cooperatives->isEmpty()) {
            $nombreSubventionsCooperatives = 20;
            
            for ($i = 0; $i < $nombreSubventionsCooperatives; $i++) {
                $cooperative = $cooperatives->random();
                $typeAide = $faker->randomElement($typesAides);
                
                // Montants plus élevés pour les coopératives
                $montant = match(true) {
                    str_contains($typeAide, 'développement coopératif') => $faker->numberBetween(50000, 200000),
                    str_contains($typeAide, 'construction') => $faker->numberBetween(30000, 150000),
                    str_contains($typeAide, 'équipement') || str_contains($typeAide, 'matériel') => $faker->numberBetween(20000, 80000),
                    str_contains($typeAide, 'formation') => $faker->numberBetween(10000, 40000),
                    default => $faker->numberBetween(15000, 60000)
                };
                
                Subvention::create([
                    'beneficiaire_type' => 'cooperative',
                    'beneficiaire_id' => $cooperative->id,
                    'type_aide' => $typeAide,
                    'montant' => $montant,
                    'date_attribution' => $faker->dateTimeBetween('-2 years', 'now')->format('Y-m-d'),
                    'source' => $faker->randomElement($sources),
                    'description' => $faker->sentence(12),
                ]);
                
                $totalSubventions++;
            }
        }
        
        echo "✅ {$totalSubventions} subventions créées avec succès\n";
        
        // Statistiques
        $montantTotal = Subvention::sum('montant');
        $subventionsEleveurs = Subvention::where('beneficiaire_type', 'eleveur')->count();
        $subventionsCooperatives = Subvention::where('beneficiaire_type', 'cooperative')->count();
        
        echo "📊 Statistiques des subventions :\n";
        echo "   - Montant total des aides: " . number_format($montantTotal, 2) . " MAD\n";
        echo "   - Subventions aux éleveurs: {$subventionsEleveurs}\n";
        echo "   - Subventions aux coopératives: {$subventionsCooperatives}\n";
    }
}