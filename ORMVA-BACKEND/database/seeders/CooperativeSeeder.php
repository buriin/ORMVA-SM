<?php

namespace Database\Seeders;

use App\Models\Cooperative;
use Illuminate\Database\Seeder;
use Faker\Factory as Faker;

class CooperativeSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('fr_FR');
        
        // Noms typiques de coopératives agricoles
        $nomsCooperatives = [
            'Coopérative Agricole Al Amal',
            'Coopérative d\'Élevage Souss',
            'Groupement des Éleveurs du Massa',
            'Coopérative Tamaynut',
            'Association des Éleveurs d\'Agadir',
            'Coopérative Al Ittihad',
            'Groupement Pastoral Taroudant',
            'Coopérative Azrou N\'Fask',
            'Association Agricole Tiznit',
            'Coopérative Tafraout',
            'Groupement Al Ouafa',
            'Coopérative Argana',
            'Association Pastorale Chtouka',
            'Coopérative Al Baraka',
            'Groupement Igherm'
        ];
        
        $communes = [
            'Agadir', 'Inezgane', 'Ait Melloul', 'Taroudant', 'Tiznit',
            'Ouled Teima', 'Biougra', 'Massa', 'Sidi Bibi', 'Aourir'
        ];
        
        $provinces = ['Agadir-Ida Ou Tanane', 'Inezgane-Ait Melloul', 'Chtouka-Ait Baha', 'Taroudant', 'Tiznit'];
        
        $prenoms = [
            'Mohamed', 'Ahmed', 'Hassan', 'Omar', 'Youssef', 'Abdelkader', 'Mustapha',
            'Fatima', 'Aicha', 'Khadija', 'Zahra', 'Hafida'
        ];
        
        $noms = [
            'Benali', 'Alaoui', 'Hassani', 'El Amrani', 'Berrada', 'Ouali',
            'Idrissi', 'Bennani', 'Cherkaoui', 'Lahlou'
        ];

        foreach ($nomsCooperatives as $nom) {
            Cooperative::create([
                'nom' => $nom,
                'responsable' => $faker->randomElement($prenoms) . ' ' . $faker->randomElement($noms),
                'telephone' => '05' . $faker->numberBetween(20000000, 29999999),
                'adresse' => $faker->streetAddress,
                'commune' => $faker->randomElement($communes),
                'province' => $faker->randomElement($provinces),
                'date_creation' => $faker->dateTimeBetween('-5 years', '-1 year')->format('Y-m-d'),
            ]);
        }
        
        echo "✅ " . count($nomsCooperatives) . " coopératives créées avec succès\n";
    }
}