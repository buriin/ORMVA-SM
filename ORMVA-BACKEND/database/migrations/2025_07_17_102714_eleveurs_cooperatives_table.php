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
        Schema::create('eleveur_cooperative', function (Blueprint $table) {
            $table->id();
            $table->foreignId('eleveur_id')->constrained('eleveurs')->onDelete('cascade');
            $table->foreignId('cooperative_id')->constrained('cooperatives')->onDelete('cascade');
            $table->timestamps();
            
            // Éviter les doublons
            $table->unique(['eleveur_id', 'cooperative_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('eleveur_cooperative');
    }
};