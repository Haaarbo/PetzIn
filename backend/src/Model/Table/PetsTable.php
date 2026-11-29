<?php
declare(strict_types=1);

namespace App\Model\Table;

use Cake\ORM\Query\SelectQuery;
use Cake\ORM\RulesChecker;
use Cake\ORM\Table;
use Cake\Validation\Validator;

/**
 * Pets Model
 *
 * @property \App\Model\Table\BreedsTable&\Cake\ORM\Association\BelongsTo $Breeds
 * @property \App\Model\Table\OwnersTable&\Cake\ORM\Association\BelongsTo $Owners
 * @property \App\Model\Table\ReservationsTable&\Cake\ORM\Association\BelongsToMany $Reservations
 *
 * @method \App\Model\Entity\Pet newEmptyEntity()
 * @method \App\Model\Entity\Pet newEntity(array $data, array $options = [])
 * @method array<\App\Model\Entity\Pet> newEntities(array $data, array $options = [])
 * @method \App\Model\Entity\Pet get(mixed $primaryKey, array|string $finder = 'all', \Psr\SimpleCache\CacheInterface|string|null $cache = null, \Closure|string|null $cacheKey = null, mixed ...$args)
 * @method \App\Model\Entity\Pet findOrCreate($search, ?callable $callback = null, array $options = [])
 * @method \App\Model\Entity\Pet patchEntity(\Cake\Datasource\EntityInterface $entity, array $data, array $options = [])
 * @method array<\App\Model\Entity\Pet> patchEntities(iterable $entities, array $data, array $options = [])
 * @method \App\Model\Entity\Pet|false save(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method \App\Model\Entity\Pet saveOrFail(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method iterable<\App\Model\Entity\Pet>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Pet>|false saveMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Pet>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Pet> saveManyOrFail(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Pet>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Pet>|false deleteMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Pet>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Pet> deleteManyOrFail(iterable $entities, array $options = [])
 */
class PetsTable extends Table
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

        $this->setTable('pets');
        $this->setDisplayField('name_pet');
        $this->setPrimaryKey('id');

        $this->belongsTo('Breeds', [
            'foreignKey' => 'breeds_id',
            'joinType' => 'INNER',
        ]);
        $this->belongsTo('Owners', [
            'foreignKey' => 'owners_id',
            'joinType' => 'INNER',
        ]);
        $this->belongsToMany('Reservations', [
            'foreignKey' => 'pets_id',
            'targetForeignKey' => 'reservations_id',
            'joinTable' => 'pets_reservations',
        ]);
    }

    /**
     * Default validation rules.
     *
     * @param \Cake\Validation\Validator $validator Validator instance.
     * @return \Cake\Validation\Validator
     */
    public function validationDefault(Validator $validator): Validator
    {
        $validator
            ->integer('breeds_id')
            ->notEmptyString('breeds_id');

        $validator
            ->integer('owners_id')
            ->notEmptyString('owners_id');

        $validator
            ->scalar('name_pet')
            ->maxLength('name_pet', 100)
            ->requirePresence('name_pet', 'create')
            ->notEmptyString('name_pet');

        return $validator;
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
        $rules->add($rules->existsIn(['breeds_id'], 'Breeds'), ['errorField' => 'breeds_id']);
        $rules->add($rules->existsIn(['owners_id'], 'Owners'), ['errorField' => 'owners_id']);

        return $rules;
    }
}
