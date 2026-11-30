<?php
declare(strict_types=1);

namespace App\Controller\Api;

use App\Service\ReservationService;
use Cake\Http\Response;

class KennelsController extends ApiController
{
    public function available(): Response
    {
        return $this->handle(function (): Response {
            $service = new ReservationService();
            [$checkin, $checkout] = $service->parsePeriod(
                $this->request->getQuery('checkin'),
                $this->request->getQuery('checkout'),
            );

            return $this->respond(['data' => $service->availableKennels($checkin, $checkout)]);
        });
    }
}
