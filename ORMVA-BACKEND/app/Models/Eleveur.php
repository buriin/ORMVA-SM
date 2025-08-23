<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Eleveur extends Model
{
    use HasFactory;

    protected $table = 'eleveurs';

    protected $fillable = [
        'nom_complet',
        'cin',
        'telephone',
        'adresse',
        'commune',
        'province',
        'date_enregistrement',
    ];

    protected $casts = [
        'date_enregistrement' => 'date',
    ];

    /**
     * Relation avec les animaux (cheptel)
     */
    public function animaux()
    {
        return $this->hasMany(Animal::class);
    }

    /**
     * Relation many-to-many avec les coopératives
     */
    public function cooperatives()
    {
        return $this->belongsToMany(Cooperative::class, 'eleveur_cooperative');
    }

    /**
     * Relation polymorphique avec les subventions
     */
    public function subventions()
    {
        return $this->morphMany(Subvention::class, 'beneficiaire');
    }

    /**
     * Compter le nombre total d'animaux
     */
    public function getTotalAnimauxAttribute()
    {
        return $this->animaux()->sum('nombre');
    }

    /**
     * Obtenir le montant total des subventions
     */
    public function getTotalSubventionsAttribute()
    {
        return $this->subventions()->sum('montant');
    }

    /**
     * Scope pour rechercher par nom ou CIN
     */
    public function scopeSearch($query, $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('nom_complet', 'like', "%{$search}%")
              ->orWhere('cin', 'like', "%{$search}%");
        });
    }

    /**
     * Scope pour filtrer par commune
     */
    public function scopeByCommune($query, $commune)
    {
        return $query->where('commune', $commune);
    }

    /**
     * Scope pour filtrer par province
     */
    public function scopeByProvince($query, $province)
    {
        return $query->where('province', $province);
    }

    /**
     * Scope pour obtenir les éleveurs qui ne sont PAS membres d'une coopérative donnée
     */
    public function scopeNonMembres($query, $cooperativeId)
    {
        return $query->whereDoesntHave('cooperatives', function ($q) use ($cooperativeId) {
            $q->where('cooperative_id', $cooperativeId);
        });
    }

    /**
     * Vérifier si l'éleveur est membre d'une coopérative
     */
    public function estMembreDe($cooperativeId)
    {
        return $this->cooperatives()->where('cooperative_id', $cooperativeId)->exists();
    }

    /**
     * Obtenir le nombre d'animaux (alias pour compatibilité)
     */
    public function getNombreAnimauxAttribute()
    {
        return $this->getTotalAnimauxAttribute();
    }
}