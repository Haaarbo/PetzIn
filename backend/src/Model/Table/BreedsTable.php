<?php
declare(strict_types=1);

namespace App\Model\Table;

use Cake\ORM\Query\SelectQuery;
use Cake\ORM\RulesChecker;
use Cake\ORM\Table;
use Cake\Validation\Validator;

/**
 * Breeds Model
 *
 * @property \App\Model\Table\SpeciesTable&\Cake\ORM\Association\BelongsTo $Species
 *
 * @method \App\Model\Entity\Breed newEmptyEntity()
 * @method \App\Model\Entity\Breed newEntity(array $data, array $options = [])
 * @method array<\App\Model\Entity\Breed> newEntities(array $data, array $options = [])
 * @method \App\Model\Entity\Breed get(mixed $primaryKey, array|string $finder = 'all', \Psr\SimpleCache\CacheInterface|string|null $cache = null, \Closure|string|null $cacheKey = null, mixed ...$args)
 * @method \App\Model\Entity\Breed findOrCreate($search, ?callable $callback = null, array $options = [])
 * @method \App\Model\Entity\Breed patchEntity(\Cake\Datasource\EntityInterface $entity, array $data, array $options = [])
 * @method array<\App\Model\Entity\Breed> patchEntities(iterable $entities, array $data, array $options = [])
 * @method \App\Model\Entity\Breed|false save(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method \App\Model\Entity\Breed saveOrFail(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method iterable<\App\Model\Entity\Breed>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Breed>|false saveMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Breed>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Breed> saveManyOrFail(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Breed>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Breed>|false deleteMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Breed>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Breed> deleteManyOrFail(iterable $entities, array $options = [])
 */
class BreedsTable extends Table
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

        $this->setTable('breeds');
        $this->setDisplayField('name_breed');
        $this->setPrimaryKey('id');
        $this->hasMany('Pets', ['foreignKey' => 'breeds_id']);

        $this->belongsTo('Species', [
            'foreignKey' => 'species_id',
            'joinType' => 'INNER',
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
            ->integer('species_id')
            ->notEmptyString('species_id');

        $validator
            ->scalar('name_breed')
            ->maxLength('name_breed', 100)
            ->requirePresence('name_breed', 'create')
            ->notEmptyString('name_breed')
            ->add('name_breed', 'unique', ['rule' => 'validateUnique', 'provider' => 'table']);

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
        $rules->add($rules->isUnique(['name_breed']), ['errorField' => 'name_breed']);
        $rules->add($rules->existsIn(['species_id'], 'Species'), ['errorField' => 'species_id']);

        return $rules;
    }
}
