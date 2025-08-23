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
        Schema::create('eleveurs', function (Blueprint $table) {
            $table->id();
            $table->string('nom_complet', 150);
            $table->string('cin', 20)->unique();
            $table->string('telephone', 20)->nullable();
            $table->string('adresse', 255)->nullable();
            $table->string('commune', 100)->nullable();
            $table->string('province', 100)->nullable();
            $table->date('date_enregistrement')->default(now());
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('eleveurs');
    }
};