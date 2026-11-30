<?php
declare(strict_types=1);

namespace App\Model\Table;

use Cake\ORM\Query\SelectQuery;
use Cake\ORM\RulesChecker;
use Cake\ORM\Table;
use Cake\Validation\Validator;

/**
 * Species Model
 *
 * @property \App\Model\Table\BreedsTable&\Cake\ORM\Association\HasMany $Breeds
 *
 * @method \App\Model\Entity\Species newEmptyEntity()
 * @method \App\Model\Entity\Species newEntity(array $data, array $options = [])
 * @method array<\App\Model\Entity\Species> newEntities(array $data, array $options = [])
 * @method \App\Model\Entity\Species get(mixed $primaryKey, array|string $finder = 'all', \Psr\SimpleCache\CacheInterface|string|null $cache = null, \Closure|string|null $cacheKey = null, mixed ...$args)
 * @method \App\Model\Entity\Species findOrCreate($search, ?callable $callback = null, array $options = [])
 * @method \App\Model\Entity\Species patchEntity(\Cake\Datasource\EntityInterface $entity, array $data, array $options = [])
 * @method array<\App\Model\Entity\Species> patchEntities(iterable $entities, array $data, array $options = [])
 * @method \App\Model\Entity\Species|false save(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method \App\Model\Entity\Species saveOrFail(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method iterable<\App\Model\Entity\Species>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Species>|false saveMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Species>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Species> saveManyOrFail(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Species>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Species>|false deleteMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Species>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Species> deleteManyOrFail(iterable $entities, array $options = [])
 */
class SpeciesTable extends Table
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

        $this->setTable('species');
        $this->setDisplayField('name_specie');
        $this->setPrimaryKey('id');

        $this->hasMany('Breeds', [
            'foreignKey' => 'species_id',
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
            ->scalar('name_specie')
            ->maxLength('name_specie', 50)
            ->requirePresence('name_specie', 'create')
            ->notEmptyString('name_specie')
            ->add('name_specie', 'unique', ['rule' => 'validateUnique', 'provider' => 'table', 'message' => 'Esta espécie já está cadastrada.']);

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
        $rules->add($rules->isUnique(['name_specie'], 'Esta espécie já está cadastrada.'), ['errorField' => 'name_specie']);

        return $rules;
    }
}
