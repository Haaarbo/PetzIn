<?php
declare(strict_types=1);

namespace App\Model\Table;

use Cake\ORM\Query\SelectQuery;
use Cake\ORM\RulesChecker;
use Cake\ORM\Table;
use Cake\Validation\Validator;

/**
 * Owners Model
 *
 * @method \App\Model\Entity\Owner newEmptyEntity()
 * @method \App\Model\Entity\Owner newEntity(array $data, array $options = [])
 * @method array<\App\Model\Entity\Owner> newEntities(array $data, array $options = [])
 * @method \App\Model\Entity\Owner get(mixed $primaryKey, array|string $finder = 'all', \Psr\SimpleCache\CacheInterface|string|null $cache = null, \Closure|string|null $cacheKey = null, mixed ...$args)
 * @method \App\Model\Entity\Owner findOrCreate($search, ?callable $callback = null, array $options = [])
 * @method \App\Model\Entity\Owner patchEntity(\Cake\Datasource\EntityInterface $entity, array $data, array $options = [])
 * @method array<\App\Model\Entity\Owner> patchEntities(iterable $entities, array $data, array $options = [])
 * @method \App\Model\Entity\Owner|false save(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method \App\Model\Entity\Owner saveOrFail(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method iterable<\App\Model\Entity\Owner>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Owner>|false saveMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Owner>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Owner> saveManyOrFail(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Owner>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Owner>|false deleteMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Owner>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Owner> deleteManyOrFail(iterable $entities, array $options = [])
 */
class OwnersTable extends Table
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

        $this->setTable('owners');
        $this->setDisplayField('cpf');
        $this->setPrimaryKey('id');
        $this->hasMany('Pets', ['foreignKey' => 'owners_id']);
        $this->hasMany('Phones', ['foreignKey' => 'owners_id']);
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
            ->scalar('cpf')
            ->maxLength('cpf', 15)
            ->requirePresence('cpf', 'create')
            ->notEmptyString('cpf')
            ->add('cpf', 'unique', ['rule' => 'validateUnique', 'provider' => 'table', 'message' => 'Já existe um dono cadastrado com este CPF.']);

        $validator
            ->scalar('name_owner')
            ->maxLength('name_owner', 255)
            ->requirePresence('name_owner', 'create')
            ->notEmptyString('name_owner');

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
        $rules->add($rules->isUnique(['cpf'], 'Já existe um dono cadastrado com este CPF.'), ['errorField' => 'cpf']);

        return $rules;
    }
}
