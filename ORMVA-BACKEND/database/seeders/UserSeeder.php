<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Créer ou mettre à jour un utilisateur admin
        $admin = User::updateOrCreate(
            ['nom_utilisateur' => 'admin'], // condition pour chercher l'utilisateur
            [
                'mot_de_passe' => Hash::make('password123'),
                'role' => 'admin',
                'agent_nom' => 'Administrateur Système',
                'telephone' => '0661234567',
                'email' => 'admin@ormva.ma',
            ]
        );

        $adminToken = $admin->createToken('admin-token')->plainTextToken;
        echo "Token Admin : {$adminToken}\n";

        // Agent élevage
        $agentElevage = User::updateOrCreate(
            ['nom_utilisateur' => 'agent_elevage'],
            [
                'mot_de_passe' => Hash::make('password123'),
                'role' => 'agent_elevage',
                'agent_nom' => 'Ahmed Benali',
                'telephone' => '0662345678',
                'email' => 'ahmed.benali@ormva.ma',
            ]
        );

        $elevageToken = $agentElevage->createToken('elevage-token')->plainTextToken;
        echo "Token Agent Elevage : {$elevageToken}\n";

        // Agent coopérative
        $agentCoop = User::updateOrCreate(
            ['nom_utilisateur' => 'agent_coop'],
            [
                'mot_de_passe' => Hash::make('password123'),
                'role' => 'agent_cooperative',
                'agent_nom' => 'Fatima Zahra',
                'telephone' => '0663456789',
                'email' => 'fatima.zahra@ormva.ma',
            ]
        );

        $coopToken = $agentCoop->createToken('coop-token')->plainTextToken;
        echo "Token Agent Coopérative : {$coopToken}\n";
    }
}
