<?php
declare(strict_types=1);

namespace App\Test\Fixture;

use Cake\TestSuite\Fixture\TestFixture;

/**
 * PetsReservationsFixture
 */
class PetsReservationsFixture extends TestFixture
{
    /**
     * Init method
     *
     * @return void
     */
    public function init(): void
    {
        $this->records = [
            [
                'pets_id' => 1,
                'reservations_id' => 1,
            ],
        ];
        parent::init();
    }
}
