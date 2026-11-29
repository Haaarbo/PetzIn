<?php
declare(strict_types=1);

namespace App\Test\Fixture;

use Cake\TestSuite\Fixture\TestFixture;

/**
 * ReservationsFixture
 */
class ReservationsFixture extends TestFixture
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
                'id' => 1,
                'kennels_id' => 1,
                'checkin' => '2026-11-29',
                'checkout' => '2026-11-29',
                'total_amount' => 1.5,
                'created' => '2026-11-29 17:27:06',
                'modified' => '2026-11-29 17:27:06',
            ],
        ];
        parent::init();
    }
}
