<?php

// @formatter:off
// phpcs:ignoreFile
/**
 * A helper file for your Eloquent Models
 * Copy the phpDocs from this file to the correct Model,
 * And remove them from this file, to prevent double declarations.
 *
 * @author Barry vd. Heuvel <barryvdh@gmail.com>
 */


namespace App\Models{
/**
 * @property int $id
 * @property int $eleveur_id
 * @property string $espece
 * @property string|null $race
 * @property int $nombre
 * @property \Illuminate\Support\Carbon $date_enregistrement
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read \App\Models\Eleveur $eleveur
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal byEspece($espece)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal byRace($race)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal statsParEspece()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal whereDateEnregistrement($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal whereEleveurId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal whereEspece($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal whereNombre($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal whereRace($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Animal whereUpdatedAt($value)
 */
	class Animal extends \Eloquent {}
}

namespace App\Models{
/**
 * @property int $id
 * @property string $nom
 * @property string $responsable
 * @property string|null $telephone
 * @property string|null $adresse
 * @property string|null $commune
 * @property string|null $province
 * @property \Illuminate\Support\Carbon $date_creation
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Eleveur> $eleveurs
 * @property-read int|null $eleveurs_count
 * @property-read mixed $nombre_membres
 * @property-read mixed $total_animaux_membres
 * @property-read mixed $total_subventions
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Subvention> $subventions
 * @property-read int|null $subventions_count
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative byCommune($commune)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative byProvince($province)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative search($search)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative whereAdresse($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative whereCommune($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative whereDateCreation($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative whereNom($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative whereProvince($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative whereResponsable($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative whereTelephone($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Cooperative whereUpdatedAt($value)
 */
	class Cooperative extends \Eloquent {}
}

namespace App\Models{
/**
 * @property int $id
 * @property string $nom_complet
 * @property string $cin
 * @property string|null $telephone
 * @property string|null $adresse
 * @property string|null $commune
 * @property string|null $province
 * @property \Illuminate\Support\Carbon $date_enregistrement
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Animal> $animaux
 * @property-read int|null $animaux_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Cooperative> $cooperatives
 * @property-read int|null $cooperatives_count
 * @property-read mixed $total_animaux
 * @property-read mixed $total_subventions
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Subvention> $subventions
 * @property-read int|null $subventions_count
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur byCommune($commune)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur byProvince($province)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur search($search)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur whereAdresse($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur whereCin($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur whereCommune($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur whereDateEnregistrement($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur whereNomComplet($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur whereProvince($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur whereTelephone($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Eleveur whereUpdatedAt($value)
 */
	class Eleveur extends \Eloquent {}
}

namespace App\Models{
/**
 * @property int $id
 * @property string $beneficiaire_type
 * @property int $beneficiaire_id
 * @property string $type_aide
 * @property numeric $montant
 * @property \Illuminate\Support\Carbon $date_attribution
 * @property string|null $source
 * @property string|null $description
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read \Illuminate\Database\Eloquent\Model|\Eloquent $beneficiaire
 * @property-read mixed $beneficiaire_nom
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention byMonth($month, $year = null)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention byTypeAide($type)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention byYear($year)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention forCooperatives()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention forEleveurs()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention statsParBeneficiaire()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention statsParType()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention whereBeneficiaireId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention whereBeneficiaireType($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention whereDateAttribution($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention whereDescription($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention whereMontant($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention whereSource($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention whereTypeAide($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Subvention whereUpdatedAt($value)
 */
	class Subvention extends \Eloquent {}
}

namespace App\Models{
/**
 * @property int $id
 * @property string $nom_utilisateur
 * @property string $mot_de_passe
 * @property string $role
 * @property string $agent_nom
 * @property string|null $telephone
 * @property string|null $email
 * @property \Illuminate\Support\Carbon|null $email_verified_at
 * @property string|null $remember_token
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read mixed $role_label
 * @property-read \Illuminate\Notifications\DatabaseNotificationCollection<int, \Illuminate\Notifications\DatabaseNotification> $notifications
 * @property-read int|null $notifications_count
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \Laravel\Sanctum\PersonalAccessToken> $tokens
 * @property-read int|null $tokens_count
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User byRole($role)
 * @method static \Database\Factories\UserFactory factory($count = null, $state = [])
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User search($search)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereAgentNom($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereEmail($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereEmailVerifiedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereMotDePasse($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereNomUtilisateur($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereRememberToken($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereRole($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereTelephone($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|User whereUpdatedAt($value)
 */
	class User extends \Eloquent {}
}

