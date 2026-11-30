<?php
declare(strict_types=1);

namespace App\Controller\Api;

use Cake\Http\Response;
use Cake\ORM\Query\SelectQuery;

class PetsController extends ApiController
{
    protected array $contain = ['Owners', 'Breeds' => ['Species']];
    protected array $filterable = ['owners_id', 'breeds_id'];

    public function reservations(string $id): Response
    {
        return $this->handle(function () use ($id): Response {
            $pet = $this->findEntity($id);

            $history = $this->fetchTable('Reservations')->find()
                ->innerJoinWith('Pets', fn (SelectQuery $q) => $q->where(['Pets.id' => $pet->id]))
                ->contain(['Kennels', 'Pets'])
                ->orderBy(['Reservations.checkin' => 'DESC'])
                ->all();

            return $this->respond(['pet' => $pet, 'data' => $history]);
        });
    }
}
