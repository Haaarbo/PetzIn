<?php
declare(strict_types=1);

namespace App\Model\Table;

use Cake\ORM\Query\SelectQuery;
use Cake\ORM\RulesChecker;
use Cake\ORM\Table;
use Cake\Validation\Validator;

/**
 * PetsReservations Model
 *
 * @property \App\Model\Table\PetsTable&\Cake\ORM\Association\BelongsTo $Pets
 * @property \App\Model\Table\ReservationsTable&\Cake\ORM\Association\BelongsTo $Reservations
 *
 * @method \App\Model\Entity\PetsReservation newEmptyEntity()
 * @method \App\Model\Entity\PetsReservation newEntity(array $data, array $options = [])
 * @method array<\App\Model\Entity\PetsReservation> newEntities(array $data, array $options = [])
 * @method \App\Model\Entity\PetsReservation get(mixed $primaryKey, array|string $finder = 'all', \Psr\SimpleCache\CacheInterface|string|null $cache = null, \Closure|string|null $cacheKey = null, mixed ...$args)
 * @method \App\Model\Entity\PetsReservation findOrCreate($search, ?callable $callback = null, array $options = [])
 * @method \App\Model\Entity\PetsReservation patchEntity(\Cake\Datasource\EntityInterface $entity, array $data, array $options = [])
 * @method array<\App\Model\Entity\PetsReservation> patchEntities(iterable $entities, array $data, array $options = [])
 * @method \App\Model\Entity\PetsReservation|false save(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method \App\Model\Entity\PetsReservation saveOrFail(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method iterable<\App\Model\Entity\PetsReservation>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\PetsReservation>|false saveMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\PetsReservation>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\PetsReservation> saveManyOrFail(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\PetsReservation>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\PetsReservation>|false deleteMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\PetsReservation>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\PetsReservation> deleteManyOrFail(iterable $entities, array $options = [])
 */
class PetsReservationsTable extends Table
{
    /**
     * Initialize method
     *
     * @param array<string, mixed> $config The configuration for the Table.
     * @return void
     */
    public function initialize(array $config): void
    {
        parent::initialize($config);

        $this->setTable('pets_reservations');
        $this->setDisplayField(['pets_id', 'reservations_id']);
        $this->setPrimaryKey(['pets_id', 'reservations_id']);

        $this->belongsTo('Pets', [
            'foreignKey' => 'pets_id',
            'joinType' => 'INNER',
        ]);
        $this->belongsTo('Reservations', [
            'foreignKey' => 'reservations_id',
            'joinType' => 'INNER',
        ]);
    }

    /**
     * Returns a rules checker object that will be used for validating
     * application integrity.
     *
     * @param \Cake\ORM\RulesChecker $rules The rules object to be modified.
     * @return \Cake\ORM\RulesChecker
     */
    public function buildRules(RulesChecker $rules): RulesChecker
    {
        $rules->add($rules->existsIn(['pets_id'], 'Pets'), ['errorField' => 'pets_id']);
        $rules->add($rules->existsIn(['reservations_id'], 'Reservations'), ['errorField' => 'reservations_id']);

        return $rules;
    }
}
