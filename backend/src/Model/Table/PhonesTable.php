<?php
declare(strict_types=1);

namespace App\Model\Table;

use Cake\ORM\Query\SelectQuery;
use Cake\ORM\RulesChecker;
use Cake\ORM\Table;
use Cake\Validation\Validator;

/**
 * Phones Model
 *
 * @property \App\Model\Table\OwnersTable&\Cake\ORM\Association\BelongsTo $Owners
 *
 * @method \App\Model\Entity\Phone newEmptyEntity()
 * @method \App\Model\Entity\Phone newEntity(array $data, array $options = [])
 * @method array<\App\Model\Entity\Phone> newEntities(array $data, array $options = [])
 * @method \App\Model\Entity\Phone get(mixed $primaryKey, array|string $finder = 'all', \Psr\SimpleCache\CacheInterface|string|null $cache = null, \Closure|string|null $cacheKey = null, mixed ...$args)
 * @method \App\Model\Entity\Phone findOrCreate($search, ?callable $callback = null, array $options = [])
 * @method \App\Model\Entity\Phone patchEntity(\Cake\Datasource\EntityInterface $entity, array $data, array $options = [])
 * @method array<\App\Model\Entity\Phone> patchEntities(iterable $entities, array $data, array $options = [])
 * @method \App\Model\Entity\Phone|false save(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method \App\Model\Entity\Phone saveOrFail(\Cake\Datasource\EntityInterface $entity, array $options = [])
 * @method iterable<\App\Model\Entity\Phone>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Phone>|false saveMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Phone>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Phone> saveManyOrFail(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Phone>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Phone>|false deleteMany(iterable $entities, array $options = [])
 * @method iterable<\App\Model\Entity\Phone>|\Cake\Datasource\ResultSetInterface<\App\Model\Entity\Phone> deleteManyOrFail(iterable $entities, array $options = [])
 */
class PhonesTable extends Table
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

        $this->setTable('phones');
        $this->setDisplayField('phone_number');
        $this->setPrimaryKey('id');

        $this->belongsTo('Owners', [
            'foreignKey' => 'owners_id',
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
            ->integer('owners_id')
            ->notEmptyString('owners_id');

        $validator
            ->scalar('phone_number')
            ->maxLength('phone_number', 20)
            ->requirePresence('phone_number', 'create')
            ->notEmptyString('phone_number')
            ->add('phone_number', 'unique', ['rule' => 'validateUnique', 'provider' => 'table', 'message' => 'Este telefone já está cadastrado.']);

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
        $rules->add($rules->isUnique(['phone_number'], 'Este telefone já está cadastrado.'), ['errorField' => 'phone_number']);
        $rules->add($rules->existsIn(['owners_id'], 'Owners'), ['errorField' => 'owners_id']);

        return $rules;
    }
}
