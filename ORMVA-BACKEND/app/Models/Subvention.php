<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Subvention
 *
 * @property int $id
 * @property string $beneficiaire_type
 * @property int $beneficiaire_id
 * @property string $type_aide
 * @property float $montant
 * @property \Illuminate\Support\Carbon $date_attribution
 * @property string|null $source
 * @property string|null $description
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 */
class Subvention extends Model
{
    use HasFactory;

    protected $table = 'subventions';

    protected $fillable = [
        'beneficiaire_type',
        'beneficiaire_id',
        'type_aide',
        'montant',
        'date_attribution',
        'source',
        'description',
    ];

    protected $casts = [
        'date_attribution' => 'date',
        'montant' => 'decimal:2',
    ];


    protected $appends = ['beneficiaire_nom'];

    /**
     * Relation polymorphique avec le bénéficiaire
     */
    public function beneficiaire()
    {
        return $this->morphTo();
    }

    /**
     * Relation avec éleveur si bénéficiaire_type = 'eleveur'
     */
    public function eleveur()
    {
        return $this->belongsTo(Eleveur::class, 'beneficiaire_id')
                    ->where('beneficiaire_type', 'eleveur');
    }

    /**
     * Relation avec coopérative si bénéficiaire_type = 'cooperative'
     */
    public function cooperative()
    {
        return $this->belongsTo(Cooperative::class, 'beneficiaire_id')
                    ->where('beneficiaire_type', 'cooperative');
    }

    /**
     * Obtenir le nom du bénéficiaire
     */
    public function getBeneficiaireNomAttribute()
    {
        if ($this->beneficiaire_type === 'eleveur') {
            $eleveur = Eleveur::find($this->beneficiaire_id);
            return $eleveur ? $eleveur->nom_complet : 'Éleveur introuvable';
        } elseif ($this->beneficiaire_type === 'cooperative') {
            $cooperative = Cooperative::find($this->beneficiaire_id);
            return $cooperative ? $cooperative->nom : 'Coopérative introuvable';
        }
        return 'Bénéficiaire inconnu';
    }

    /**
     * Scope pour filtrer par type de bénéficiaire
     */
    public function scopeForEleveurs($query)
    {
        return $query->where('beneficiaire_type', 'eleveur');
    }

    /**
     * Scope pour filtrer par coopératives
     */
    public function scopeForCooperatives($query)
    {
        return $query->where('beneficiaire_type', 'cooperative');
    }

    /**
     * Scope pour filtrer par type d'aide
     */
    public function scopeByTypeAide($query, $type)
    {
        return $query->where('type_aide', $type);
    }

    /**
     * Scope pour filtrer par année
     */
    public function scopeByYear($query, $year)
    {
        return $query->whereYear('date_attribution', $year);
    }

    /**
     * Scope pour filtrer par mois
     */
    public function scopeByMonth($query, $month, $year = null)
    {
        $query = $query->whereMonth('date_attribution', $month);
        if ($year) {
            $query = $query->whereYear('date_attribution', $year);
        }
        return $query;
    }

    /**
     * Obtenir les statistiques par type d'aide
     */
    public function scopeStatsParType($query)
    {
        return $query->selectRaw('type_aide, COUNT(*) as nombre, SUM(montant) as total_montant')
                    ->groupBy('type_aide')
                    ->orderBy('total_montant', 'desc');
    }

    /**
     * Obtenir les statistiques par bénéficiaire
     */
    public function scopeStatsParBeneficiaire($query)
    {
        return $query->selectRaw('beneficiaire_type, COUNT(*) as nombre, SUM(montant) as total_montant')
                    ->groupBy('beneficiaire_type');
    }

    /**
     * Types d'aide disponibles
     */
    public static function getTypesAideDisponibles()
    {
        return [
            'Subvention d\'équipement',
            'Aide à l\'alimentation',
            'Soutien vétérinaire',
            'Formation technique',
            'Amélioration génétique',
            'Infrastructure',
            'Développement coopératif',
            'Modernisation',
            'Autre'
        ];
    }

    /**
     * Sources de financement disponibles
     */
    public static function getSourcesDisponibles()
    {
        return [
            'Ministère de l\'Agriculture',
            'ORMVA Souss-Massa',
            'ANEB',
            'Crédit Agricole',
            'INDH',
            'Fondation Mohammed V',
            'Agence de Développement Social',
            'Coopération Internationale',
            'ONG',
            'Secteur Privé',
            'Autre'
        ];
    }
}