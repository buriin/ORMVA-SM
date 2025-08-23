<?php

namespace Database\Seeders;

use App\Models\Eleveur;
use Illuminate\Database\Seeder;
use Faker\Factory as Faker;

class EleveurSeeder extends Seeder
{
    public function run(): void
    {
        $faker = Faker::create('fr_FR');
        
        // Communes typiques de la région Souss-Massa
        $communes = [
            'Agadir', 'Inezgane', 'Ait Melloul', 'Dcheira El Jihadia', 'Drargua',
            'Tiznit', 'Taroudant', 'Ouled Teima', 'Biougra', 'Oulad Berhil',
            'Massa', 'Sidi Bibi', 'Aourir', 'Tamraght', 'Imsouane'
        ];
        
        $provinces = ['Agadir-Ida Ou Tanane', 'Inezgane-Ait Melloul', 'Chtouka-Ait Baha', 'Taroudant', 'Tiznit'];
        
        // Prénoms marocains typiques
        $prenoms = [
            'Mohamed', 'Ahmed', 'Hassan', 'Omar', 'Youssef', 'Abdelkader', 'Mustapha',
            'Fatima', 'Aicha', 'Khadija', 'Zahra', 'Hafida', 'Malika', 'Rachida'
        ];
        
        $noms = [
            'Benali', 'Alaoui', 'Hassani', 'El Amrani', 'Berrada', 'Ouali', 'Benjelloun',
            'El Fassi', 'Tazi', 'Naciri', 'Idrissi', 'Bennani', 'Cherkaoui', 'Lahlou'
        ];

        for ($i = 0; $i < 50; $i++) {
            Eleveur::create([
                'nom_complet' => $faker->randomElement($prenoms) . ' ' . $faker->randomElement($noms),
                'cin' => 'A' . $faker->numberBetween(100000, 999999),
                'telephone' => '06' . $faker->numberBetween(10000000, 99999999),
                'adresse' => $faker->streetAddress,
                'commune' => $faker->randomElement($communes),
                'province' => $faker->randomElement($provinces),
                'date_enregistrement' => $faker->dateTimeBetween('-2 years', 'now')->format('Y-m-d'),
            ]);
        }
        
        echo "✅ 50 éleveurs créés avec succès\n";
    }
}