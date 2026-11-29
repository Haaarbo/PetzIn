<?php
declare(strict_types=1);

namespace App\Model\Entity;

use Cake\ORM\Entity;

/**
 * Reservation Entity
 *
 * @property int $id
 * @property int $kennels_id
 * @property \Cake\I18n\Date $checkin
 * @property \Cake\I18n\Date $checkout
 * @property string $total_amount
 * @property \Cake\I18n\DateTime $created
 * @property \Cake\I18n\DateTime $modified
 *
 * @property \App\Model\Entity\Kennel $kennel
 * @property \App\Model\Entity\Pet[] $pets
 */
class Reservation extends Entity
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
        'kennels_id' => true,
        'checkin' => true,
        'checkout' => true,
        'total_amount' => true,
        'created' => true,
        'modified' => true,
        'kennel' => true,
        'pets' => true,
    ];
}
