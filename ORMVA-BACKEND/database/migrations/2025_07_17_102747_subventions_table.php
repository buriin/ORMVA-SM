<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('subventions', function (Blueprint $table) {
            $table->id();
            $table->enum('beneficiaire_type', ['eleveur', 'cooperative']);
            $table->unsignedBigInteger('beneficiaire_id');
            $table->string('type_aide', 100);
            $table->decimal('montant', 10, 2);
            $table->date('date_attribution');
            $table->string('source', 150)->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
            
            // Index pour optimiser les requêtes polymorphiques
            $table->index(['beneficiaire_type', 'beneficiaire_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subventions');
    }
};