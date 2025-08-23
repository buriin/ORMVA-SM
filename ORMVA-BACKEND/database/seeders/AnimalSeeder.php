<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\Eleveur;
use Illuminate\Database\Seeder;
use Faker\Factory as Faker;

class AnimalSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create();
        
        // Espèces et races typiques du Maroc
        $especesRaces = [
            'Bovin' => ['Holstein', 'Montbéliarde', 'Brune de l\'Atlas', 'Oulmes Zaer', 'Tidili'],
            'Ovin' => ['Sardi', 'Timahdite', 'D\'man', 'Beni Guil', 'Boujaâd'],
            'Caprin' => ['Noire de Barcha', 'Drâa', 'Nord', 'Argan'],
            'Camelin' => ['Dromadaire du Sahara', 'Majahim'],
            'Équin' => ['Barbe', 'Arabe-Barbe', 'Pur-sang arabe'],
            'Volaille' => ['Poule Beldi', 'Poule de chair', 'Poule pondeuse']
        ];
        
        $eleveurs = Eleveur::all();
        
        if ($eleveurs->isEmpty()) {
            echo "❌ Aucun éleveur trouvé. Veuillez exécuter EleveurSeeder d'abord.\n";
            return;
        }
        
        $totalAnimaux = 0;
        
        foreach ($eleveurs as $eleveur) {
            // Chaque éleveur aura entre 1 et 4 types d'animaux différents
            $nombreEspeces = $faker->numberBetween(1, 4);
            $especesChoisies = $faker->randomElements(array_keys($especesRaces), $nombreEspeces);
            
            foreach ($especesChoisies as $espece) {
                $races = $especesRaces[$espece];
                $race = $faker->randomElement($races);
                
                // Nombre d'animaux selon l'espèce
                $nombre = match($espece) {
                    'Bovin' => $faker->numberBetween(2, 15),
                    'Ovin' => $faker->numberBetween(10, 100),
                    'Caprin' => $faker->numberBetween(5, 50),
                    'Camelin' => $faker->numberBetween(1, 5),
                    'Équin' => $faker->numberBetween(1, 8),
                    'Volaille' => $faker->numberBetween(20, 200),
                    default => $faker->numberBetween(5, 30)
                };
                
                Animal::create([
                    'eleveur_id' => $eleveur->id,
                    'espece' => $espece,
                    'race' => $race,
                    'nombre' => $nombre,
                    'date_enregistrement' => $faker->dateTimeBetween('-1 year', 'now')->format('Y-m-d'),
                ]);
                
                $totalAnimaux++;
            }
        }
        
        echo "✅ {$totalAnimaux} entrées d'animaux créées pour " . $eleveurs->count() . " éleveurs\n";
    }
}