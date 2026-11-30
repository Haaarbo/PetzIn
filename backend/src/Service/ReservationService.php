<?php
declare(strict_types=1);

namespace App\Service;

use App\Exception\ApiException;
use Cake\Datasource\EntityInterface;
use Cake\ORM\Locator\LocatorAwareTrait;
use Cake\ORM\Query\SelectQuery;
use DateTimeImmutable;

class ReservationService
{
    use LocatorAwareTrait;

    public const MAX_PETS = 2;

    // sem kennels_id, usa o primeiro canil livre
    public function save(array $data, ?EntityInterface $existing = null): EntityInterface
    {
        [$checkin, $checkout] = $this->parsePeriod(
            $data['checkin'] ?? $existing?->checkin?->format('Y-m-d'),
            $data['checkout'] ?? $existing?->checkout?->format('Y-m-d'),
        );

        $petIds = $this->resolvePetIds($data['pet_ids'] ?? $this->currentPetIds($existing));
        $this->assertSameOwner($petIds);

        $ignoreId = $existing?->id;
        $kennel = $this->resolveKennel(
            $data['kennels_id'] ?? $existing?->kennels_id,
            $checkin,
            $checkout,
            $ignoreId,
        );
        $this->assertPetsFree($petIds, $checkin, $checkout, $ignoreId);

        $nights = $checkin->diff($checkout)->days;
        $payload = [
            'kennels_id' => $kennel->id,
            'checkin' => $checkin->format('Y-m-d'),
            'checkout' => $checkout->format('Y-m-d'),
            'total_amount' => round((float)$kennel->daily_rate * $nights, 2),
            'pets' => ['_ids' => $petIds],
        ];

        $reservations = $this->fetchTable('Reservations');
        $entity = $existing === null
            ? $reservations->newEntity($payload, ['associated' => ['Pets']])
            : $reservations->patchEntity($existing, $payload, ['associated' => ['Pets']]);

        if (!$reservations->save($entity)) {
            throw new ApiException('Dados inválidos.', 422, $entity->getErrors());
        }

        return $entity;
    }

    public function parsePeriod(mixed $checkinRaw, mixed $checkoutRaw): array
    {
        $errors = [];
        $checkin = $this->parseDate($checkinRaw, 'checkin', $errors);
        $checkout = $this->parseDate($checkoutRaw, 'checkout', $errors);

        if (!$errors && $checkout <= $checkin) {
            $errors['checkout'] = 'A data de saída deve ser posterior à data de entrada.';
        }
        if ($errors) {
            throw new ApiException('Datas inválidas.', 422, $errors);
        }

        return [$checkin, $checkout];
    }

    public function availableKennels(DateTimeImmutable $checkin, DateTimeImmutable $checkout, ?int $ignoreId = null): array
    {
        $busy = $this->overlapping(
            $this->fetchTable('Reservations')->find()->select(['Reservations.kennels_id']),
            $checkin,
            $checkout,
            $ignoreId,
        );

        return $this->fetchTable('Kennels')->find()
            ->where(['Kennels.id NOT IN' => $busy])
            ->orderBy(['Kennels.id' => 'ASC'])
            ->all()
            ->toList();
    }

    private function parseDate(mixed $value, string $field, array &$errors): ?DateTimeImmutable
    {
        if (!is_string($value) || !preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $value, $m)) {
            $errors[$field] = 'Informe a data no formato AAAA-MM-DD.';

            return null;
        }
        if (!checkdate((int)$m[2], (int)$m[3], (int)$m[1])) {
            $errors[$field] = 'Data inexistente no calendário.';

            return null;
        }

        return new DateTimeImmutable($value);
    }

    private function currentPetIds(?EntityInterface $existing): array
    {
        if ($existing === null) {
            return [];
        }

        return array_map(fn ($pet) => $pet->id, $existing->pets ?? []);
    }

    private function resolvePetIds(mixed $raw): array
    {
        if (!is_array($raw) || $raw === []) {
            throw new ApiException('Dados inválidos.', 422, ['pet_ids' => 'Informe ao menos um pet.']);
        }

        $ids = array_values(array_unique(array_map('intval', $raw)));
        if (count($ids) > self::MAX_PETS) {
            throw new ApiException('Dados inválidos.', 422, [
                'pet_ids' => 'Uma reserva aceita no máximo ' . self::MAX_PETS . ' pets.',
            ]);
        }

        $found = $this->fetchTable('Pets')->find()
            ->select(['Pets.id'])
            ->where(['Pets.id IN' => $ids])
            ->all()
            ->extract('id')
            ->toList();
        $missing = array_diff($ids, $found);
        if ($missing) {
            throw new ApiException('Dados inválidos.', 422, [
                'pet_ids' => 'Pet(s) inexistente(s): ' . implode(', ', $missing),
            ]);
        }

        return $ids;
    }

    private function assertSameOwner(array $petIds): void
    {
        $owners = $this->fetchTable('Pets')->find()
            ->select(['Pets.owners_id'])
            ->where(['Pets.id IN' => $petIds])
            ->all()
            ->extract('owners_id')
            ->toList();

        if (count(array_unique($owners)) > 1) {
            throw new ApiException('Dados inválidos.', 422, [
                'pet_ids' => 'Os pets de uma mesma reserva devem ser do mesmo dono.',
            ]);
        }
    }

    private function resolveKennel(mixed $kennelId, DateTimeImmutable $checkin, DateTimeImmutable $checkout, ?int $ignoreId): EntityInterface
    {
        if ($kennelId === null || $kennelId === '') {
            $available = $this->availableKennels($checkin, $checkout, $ignoreId);
            if ($available === []) {
                throw new ApiException('Hotel lotado: não há canis livres nesse período.', 409);
            }

            return $available[0];
        }

        $kennel = $this->fetchTable('Kennels')->find()->where(['Kennels.id' => (int)$kennelId])->first();
        if ($kennel === null) {
            throw new ApiException('Dados inválidos.', 422, ['kennels_id' => 'Canil inexistente.']);
        }

        $busy = $this->overlapping(
            $this->fetchTable('Reservations')->find()->where(['Reservations.kennels_id' => $kennel->id]),
            $checkin,
            $checkout,
            $ignoreId,
        )->count() > 0;
        if ($busy) {
            throw new ApiException("O canil {$kennel->id} já está reservado nesse período.", 409);
        }

        return $kennel;
    }

    private function assertPetsFree(array $petIds, DateTimeImmutable $checkin, DateTimeImmutable $checkout, ?int $ignoreId): void
    {
        $query = $this->fetchTable('Reservations')->find()
            ->innerJoinWith('Pets', fn (SelectQuery $q) => $q->where(['Pets.id IN' => $petIds]));

        if ($this->overlapping($query, $checkin, $checkout, $ignoreId)->count() > 0) {
            throw new ApiException('Um dos pets já tem reserva nesse período.', 409);
        }
    }

    // períodos se sobrepõem se a entrada é antes da outra saída e a saída depois da outra entrada
    private function overlapping(SelectQuery $query, DateTimeImmutable $checkin, DateTimeImmutable $checkout, ?int $ignoreId): SelectQuery
    {
        $query->where([
            'Reservations.checkin <' => $checkout->format('Y-m-d'),
            'Reservations.checkout >' => $checkin->format('Y-m-d'),
            'Reservations.canceled_at IS' => null,
        ]);
        if ($ignoreId !== null) {
            $query->where(['Reservations.id !=' => $ignoreId]);
        }

        return $query;
    }
}
