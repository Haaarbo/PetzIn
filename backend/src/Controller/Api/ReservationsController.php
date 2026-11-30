<?php
declare(strict_types=1);

namespace App\Controller\Api;

use App\Exception\ApiException;
use App\Service\ReservationService;
use Cake\Http\Response;
use Cake\I18n\DateTime;

class ReservationsController extends ApiController
{
    protected array $contain = ['Kennels', 'Pets'];
    protected array $filterable = ['kennels_id'];

    private ReservationService $service;

    public function initialize(): void
    {
        parent::initialize();
        $this->service = new ReservationService();
    }

    // corpo: { pet_ids: [1, 2], checkin, checkout, kennels_id (opcional) }
    public function add(): Response
    {
        return $this->handle(function (): Response {
            $entity = $this->service->save((array)$this->request->getData());

            return $this->respond(['data' => $this->findEntity($entity->id)], 201);
        });
    }

    public function cancel(string $id): Response
    {
        return $this->handle(function () use ($id): Response {
            $reservation = $this->findEntity($id);
            if ($reservation->canceled_at !== null) {
                throw new ApiException('Esta reserva já foi cancelada.', 409);
            }

            $reservation->canceled_at = DateTime::now();
            $this->persist($reservation);

            return $this->respond(['data' => $this->findEntity($id)]);
        });
    }

    public function edit(string $id): Response
    {
        return $this->handle(function () use ($id): Response {
            $entity = $this->service->save((array)$this->request->getData(), $this->findEntity($id));

            return $this->respond(['data' => $this->findEntity($entity->id)]);
        });
    }
}
