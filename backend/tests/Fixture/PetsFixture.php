<?php
declare(strict_types=1);

namespace App\Test\Fixture;

use Cake\TestSuite\Fixture\TestFixture;

/**
 * PetsFixture
 */
class PetsFixture extends TestFixture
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
                'breeds_id' => 1,
                'owners_id' => 1,
                'name_pet' => 'Lorem ipsum dolor sit amet',
            ],
        ];
        parent::init();
    }
}
