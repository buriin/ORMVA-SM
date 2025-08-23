<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Cooperative extends Model
{
    use HasFactory;

    protected $table = 'cooperatives';

    protected $fillable = [
        'nom',
        'responsable',
        'adresse',
        'commune',
        'province',
        'telephone',
        'date_creation',
    ];

    protected $casts = [
        'date_creation' => 'date',
    ];

    /**
     * Relation many-to-many avec les éleveurs
     */
    public function eleveurs()
    {
        return $this->belongsToMany(Eleveur::class, 'eleveur_cooperative', 'cooperative_id', 'eleveur_id')
                    ->withTimestamps();
    }

    /**
     * Relation polymorphique avec les subventions
     */
    public function subventions()
    {
        return $this->morphMany(Subvention::class, 'beneficiaire');
    }

    /**
     * Vérifier si un éleveur est membre de cette coopérative
     */
    public function aEleveurMembre($eleveurId)
    {
        return $this->eleveurs()->where('eleveur_id', $eleveurId)->exists();
    }

    /**
     * Ajouter un éleveur à la coopérative
     */
    public function ajouterEleveur($eleveurId, $dateAdhesion = null)
    {
        if (!$this->aEleveurMembre($eleveurId)) {
            $pivotData = [
                'created_at' => now(),
                'updated_at' => now()
            ];
            
            // Si une date d'adhésion est fournie, l'ajouter aux données pivot
            if ($dateAdhesion) {
                $pivotData['date_adhesion'] = $dateAdhesion;
            }
            
            $this->eleveurs()->attach($eleveurId, $pivotData);
            return true;
        }
        return false;
    }

    /**
     * Retirer un éleveur de la coopérative
     */
    public function retirerEleveur($eleveurId)
    {
        return $this->eleveurs()->detach($eleveurId);
    }

    /**
     * Mettre à jour le statut d'un éleveur (si vous avez une colonne statut dans la table pivot)
     */
    public function mettreAJourStatutEleveur($eleveurId, $statut)
    {
        if ($this->aEleveurMembre($eleveurId)) {
            $this->eleveurs()->updateExistingPivot($eleveurId, [
                'statut' => $statut,
                'updated_at' => now()
            ]);
            return true;
        }
        return false;
    }

    /**
     * Obtenir le nombre total de membres
     */
    public function getTotalMembresAttribute()
    {
        return $this->eleveurs()->count();
    }

    /**
     * Obtenir le montant total des subventions
     */
    public function getTotalSubventionsAttribute()
    {
        return $this->subventions()->sum('montant') ?? 0;
    }

    /**
     * Scope pour rechercher par nom ou responsable
     */
    public function scopeSearch($query, $search)
    {
        return $query->where(function($q) use ($search) {
            $q->where('nom', 'like', "%{$search}%")
              ->orWhere('responsable', 'like', "%{$search}%")
              ->orWhere('telephone', 'like', "%{$search}%")
              ->orWhere('commune', 'like', "%{$search}%")
              ->orWhere('province', 'like', "%{$search}%");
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
     * Scope pour obtenir les coopératives avec au moins un membre
     */
    public function scopeAvecMembres($query)
    {
        return $query->whereHas('eleveurs');
    }

    /**
     * Scope pour obtenir les coopératives sans membres
     */
    public function scopeSansMembres($query)
    {
        return $query->whereDoesntHave('eleveurs');
    }

    /**
     * Accessor pour le nombre de membres formaté
     */
    public function getNombreMembresFormateAttribute()
    {
        $count = $this->eleveurs_count ?? $this->eleveurs()->count();
        return $count . ' membre' . ($count > 1 ? 's' : '');
    }

    /**
     * Accessor pour les informations complètes de la coopérative
     */
    public function getInfosCompletesAttribute()
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'responsable' => $this->responsable,
            'adresse_complete' => trim(implode(', ', array_filter([
                $this->adresse,
                $this->commune,
                $this->province
            ]))),
            'telephone' => $this->telephone,
            'date_creation' => $this->date_creation ? $this->date_creation->format('d/m/Y') : null,
            'nombre_membres' => $this->eleveurs_count ?? $this->eleveurs()->count(),
            'total_subventions' => $this->total_subventions,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}