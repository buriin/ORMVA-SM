<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Animal extends Model
{
    use HasFactory;

    protected $table = 'animaux';

    protected $fillable = [
        'eleveur_id',
        'espece',
        'race',
        'nombre',
        'date_enregistrement',
    ];

    protected $casts = [
        'date_enregistrement' => 'date',
        'nombre' => 'integer',
    ];

    /**
     * Relation avec l'éleveur
     */
    public function eleveur()
    {
        return $this->belongsTo(Eleveur::class);
    }

    /**
     * Scope pour filtrer par espèce
     */
    public function scopeByEspece($query, $espece)
    {
        return $query->where('espece', $espece);
    }

    /**
     * Scope pour filtrer par race
     */
    public function scopeByRace($query, $race)
    {
        return $query->where('race', $race);
    }

    /**
     * Obtenir les espèces disponibles
     */
    public static function getEspecesDisponibles()
    {
        return [
            'Bovin',
            'Ovin',
            'Caprin',
            'Equin',
            'Camelin',
            'Volaille',
            'Autre'
        ];
    }

    /**
     * Scope pour les statistiques par espèce
     */
    public function scopeStatsParEspece($query)
    {
        return $query->selectRaw('espece, SUM(nombre) as total')
                    ->groupBy('espece')
                    ->orderBy('total', 'desc');
    }
}