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
        Schema::create('animaux', function (Blueprint $table) {
            $table->id();
            $table->foreignId('eleveur_id')->constrained('eleveurs')->onDelete('cascade');
            $table->string('espece', 50); // Bovin, Ovin, Caprin, etc.
            $table->string('race', 50)->nullable();
            $table->integer('nombre')->default(1);
            $table->date('date_enregistrement')->default(now());
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('animaux');
    }
};