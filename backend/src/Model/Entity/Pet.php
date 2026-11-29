<?php
declare(strict_types=1);

namespace App\Model\Entity;

use Cake\ORM\Entity;

/**
 * Pet Entity
 *
 * @property int $id
 * @property int $breeds_id
 * @property int $owners_id
 * @property string $name_pet
 *
 * @property \App\Model\Entity\Breed $breed
 * @property \App\Model\Entity\Owner $owner
 * @property \App\Model\Entity\Reservation[] $reservations
 */
class Pet extends Entity
{
    /**
     * Fields that can be mass assigned using newEntity() or patchEntity().
     *
     * Note that when '*' is set to true, this allows all unspecified fields to
     * be mass assigned. For security purposes, it is advised to set '*' to false
     * (or remove it), and explicitly make individual fields accessible as needed.
     *
     * @var array<string, bool>
     */
    protected array $_accessible = [
        'breeds_id' => true,
        'owners_id' => true,
        'name_pet' => true,
        'breed' => true,
        'owner' => true,
        'reservations' => true,
    ];
}
