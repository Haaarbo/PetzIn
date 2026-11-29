<?php
declare(strict_types=1);

namespace App\Model\Table;

use Cake\ORM\Query\SelectQuery;
use Cake\ORM\RulesChecker;
use Cake\ORM\Table;
use Cake\Validation\Validator;

/**
 * Kennels Model
 *
 * @method \App\Model\Entity\Kennel newEmptyEntity()
 * @method \App\Model\Entity\Kennel newEntity(array $data, array $options = [])
 * @method array<\App\Model\Entity\Kennel> newEntities(array $data, array $options = [])
 * @method \App\Model\Entity\Kennel get(mixed $primaryKey, array|string $finder = 'all', \Psr\SimpleCache\CacheInterface|string|null $cache = null, \Closure|string|null $cacheKey = null, mixed ...$args)
 * @method \App\Model\Entity\Kennel findOrCreate($search, ?callable $callback = null, array $options = [])
 * @method \App\Model\Entity\Kennel patchEntity(\Cake\Datasource\EntityInterface $entity, array $data, array $options = [])
 * @method array<\App\Model\Entity\Kennel> patchEntities(iterable $entities, array $data, array $options = [])
 * @method \App\Model\Entity\Kennel|false save(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method \App\Model\Entity\Kennel saveOrFail(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method iterable<\App\Model\Entity\Kennel>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Kennel>|false saveMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Kennel>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Kennel> saveManyOrFail(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Kennel>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Kennel>|false deleteMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Kennel>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Kennel> deleteManyOrFail(iterable $entities, array $options = [])
 */
class KennelsTable extends Table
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

        $this->setTable('kennels');
        $this->setDisplayField('id');
        $this->setPrimaryKey('id');
        $this->hasMany('Reservations', ['foreignKey' => 'kennels_id']);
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
            ->decimal('daily_rate')
            ->requirePresence('daily_rate', 'create')
            ->notEmptyString('daily_rate');

        return $validator;
    }
}
