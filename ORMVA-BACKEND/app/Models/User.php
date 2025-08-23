<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * App\Models\User
 *
 * @property int $id
 * @property string $nom_utilisateur
 * @property string $mot_de_passe
 * @property string $role
 * @property string $agent_nom
 * @property string|null $telephone
 * @property string|null $email
 * @property string|null $remember_token
 * @property \Illuminate\Support\Carbon|null $email_verified_at
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read string $role_label
 * @property-read \Illuminate\Database\Eloquent\Collection|\Laravel\Sanctum\PersonalAccessToken[] $tokens
 * @property-read \Illuminate\Notifications\DatabaseNotificationCollection|\Illuminate\Notifications\DatabaseNotification[] $notifications
 */
class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The table associated with the model.
     */
    protected $table = 'utilisateurs';

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'nom_utilisateur',
        'mot_de_passe',
        'role',
        'agent_nom',
        'telephone',
        'email',
    ];

    /**
     * The attributes that should be hidden for serialization.
     */
    protected $hidden = [
        'mot_de_passe',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'role' => 'string',
    ];

    /**
     * Get the password for authentication.
     */
    public function getAuthPassword()
    {
        return $this->mot_de_passe;
    }

    /**
     * Get the username for authentication.
     */
    public function getAuthIdentifierName()
    {
        return 'nom_utilisateur';
    }

    /**
     * Check if user has a specific role.
     */
    public function hasRole(string $role): bool
    {
        return $this->role === $role;
    }

    /**
     * Check if user is admin.
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * Check if user is agent elevage.
     */
    public function isAgentElevage(): bool
    {
        return $this->role === 'agent_elevage';
    }

    /**
     * Check if user is agent cooperative.
     */
    public function isAgentCooperative(): bool
    {
        return $this->role === 'agent_cooperative';
    }

    /**
     * Get role label in French
     */
    public function getRoleLabelAttribute(): string
    {
        switch ($this->role) {
            case 'admin':
                return 'Administrateur';
            case 'agent_elevage':
                return 'Agent Élevage';
            case 'agent_cooperative':
                return 'Agent Coopérative';
            default:
                return $this->role;
        }
    }

    /**
     * Scope pour filtrer par rôle
     */
    public function scopeByRole($query, string $role)
    {
        return $query->where('role', $role);
    }

    /**
     * Scope pour rechercher par nom
     */
    public function scopeSearch($query, string $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('nom_utilisateur', 'like', "%{$search}%")
              ->orWhere('agent_nom', 'like', "%{$search}%")
              ->orWhere('email', 'like', "%{$search}%");
        });
    }

    /**
     * Scope pour les utilisateurs actifs
     */
    public function scopeActive($query)
    {
        return $query->where('active', true);
    }

    /**
     * Scope pour les utilisateurs inactifs
     */
    public function scopeInactive($query)
    {
        return $query->where('active', false);
    }

    /**
     * Vérifier si l'utilisateur a un attribut spécifique
     */
    public function hasAttribute($key)
    {
        return array_key_exists($key, $this->attributes) || 
               array_key_exists($key, $this->casts) ||
               in_array($key, $this->fillable);
    }

    /**
     * Obtenir le nom complet pour affichage
     */
    public function getDisplayNameAttribute(): string
    {
        return $this->agent_nom ?: $this->nom_utilisateur;
    }

    /**
     * Vérifier si l'utilisateur peut effectuer une action sur un modèle
     */
    public function can($ability, $arguments = [])
    {
        // Logique de permissions basée sur le rôle
        switch ($this->role) {
            case 'admin':
                return true; // Admin peut tout faire
            case 'agent_elevage':
                return in_array($ability, ['view', 'create', 'update']) && 
                       (empty($arguments) || in_array(get_class($arguments[0] ?? null), ['App\Models\Eleveur', 'App\Models\Animal']));
            case 'agent_cooperative':
                return in_array($ability, ['view', 'create', 'update']) && 
                       (empty($arguments) || in_array(get_class($arguments[0] ?? null), ['App\Models\Cooperative', 'App\Models\Subvention']));
            default:
                return false;
        }
    }

    /**
     * Vérifier si l'utilisateur peut supprimer
     */
    public function canDelete($model = null)
    {
        return $this->isAdmin();
    }

    /**
     * Obtenir les statistiques de l'utilisateur
     */
    public function getStatsAttribute(): array
    {
        $stats = [
            'derniere_connexion' => $this->updated_at,
            'tokens_actifs' => $this->tokens()->count(),
        ];

        // Stats spécifiques par rôle
        switch ($this->role) {
            case 'agent_elevage':
                // Compter les éleveurs créés par cet agent si vous avez cette relation
                break;
            case 'agent_cooperative':
                // Compter les coopératives gérées par cet agent
                break;
        }

        return $stats;
    }

    /**
     * Obtenir les rôles disponibles
     */
    public static function getRolesDisponibles(): array
    {
        return [
            'admin' => 'Administrateur',
            'agent_elevage' => 'Agent Élevage',
            'agent_cooperative' => 'Agent Coopérative',
        ];
    }

    /**
     * Obtenir les permissions par rôle
     */
    public static function getPermissionsByRole(): array
    {
        return [
            'admin' => [
                'users' => ['create', 'read', 'update', 'delete'],
                'eleveurs' => ['create', 'read', 'update', 'delete'],
                'animaux' => ['create', 'read', 'update', 'delete'],
                'cooperatives' => ['create', 'read', 'update', 'delete'],
                'subventions' => ['create', 'read', 'update', 'delete'],
                'dashboard' => ['read'],
                'reports' => ['read'],
            ],
            'agent_elevage' => [
                'eleveurs' => ['create', 'read', 'update'],
                'animaux' => ['create', 'read', 'update'],
                'dashboard' => ['read'],
            ],
            'agent_cooperative' => [
                'cooperatives' => ['create', 'read', 'update'],
                'subventions' => ['create', 'read', 'update'],
                'dashboard' => ['read'],
            ],
        ];
    }

    /**
     * Créer un utilisateur avec mot de passe hashé
     */
    public static function createWithHashedPassword(array $data): self
    {
        if (isset($data['mot_de_passe'])) {
            $data['mot_de_passe'] = bcrypt($data['mot_de_passe']);
        }
        
        return static::create($data);
    }

    /**
     * Mettre à jour le mot de passe
     */
    public function updatePassword(string $newPassword): bool
    {
        return $this->update([
            'mot_de_passe' => bcrypt($newPassword)
        ]);
    }

    /**
     * Obtenir le nom de la table pour les requêtes
     */
    public function getTableName(): string
    {
        return $this->table;
    }
}