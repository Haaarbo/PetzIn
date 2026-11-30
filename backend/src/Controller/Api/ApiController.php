<?php
declare(strict_types=1);

namespace App\Controller\Api;

use App\Controller\AppController;
use App\Exception\ApiException;
use Cake\Database\Exception\DatabaseException;
use Cake\Datasource\EntityInterface;
use Cake\Datasource\Exception\RecordNotFoundException;
use Cake\Http\Response;
use PDOException;

abstract class ApiController extends AppController
{
    protected array $contain = [];

    protected array $filterable = [];

    public function initialize(): void
    {
        parent::initialize();
        if (!$this->defaultTable) {
            $this->defaultTable = $this->name;
        }
    }

    public function index(): Response
    {
        return $this->handle(function (): Response {
            $table = $this->fetchTable();
            $query = $table->find()
                ->contain($this->contain)
                ->orderBy([$table->aliasField('id') => 'ASC']);

            foreach ($this->filterable as $field) {
                $value = $this->request->getQuery($field);
                if ($value !== null && $value !== '') {
                    $query->where([$table->aliasField($field) => $value]);
                }
            }

            return $this->respond(['data' => $query->all()]);
        });
    }

    public function view(string $id): Response
    {
        return $this->handle(fn (): Response => $this->respond(['data' => $this->findEntity($id)]));
    }

    public function add(): Response
    {
        return $this->handle(function (): Response {
            $table = $this->fetchTable();
            $entity = $this->persist($table->newEntity((array)$this->request->getData()));

            return $this->respond(['data' => $this->findEntity($entity->id)], 201);
        });
    }

    public function edit(string $id): Response
    {
        return $this->handle(function () use ($id): Response {
            $table = $this->fetchTable();
            $entity = $table->patchEntity($this->findEntity($id), (array)$this->request->getData());
            $this->persist($entity);

            return $this->respond(['data' => $this->findEntity($id)]);
        });
    }

    public function delete(string $id): Response
    {
        return $this->handle(function () use ($id): Response {
            $entity = $this->findEntity($id);
            try {
                $this->fetchTable()->deleteOrFail($entity);
            } catch (DatabaseException | PDOException) {
                throw new ApiException('Registro em uso: existem outros registros ligados a ele.', 409);
            }

            return $this->getResponse()->withStatus(204);
        });
    }

    // converte as exceções conhecidas em respostas JSON
    protected function handle(callable $action): Response
    {
        try {
            return $action();
        } catch (RecordNotFoundException) {
            return $this->error('Registro não encontrado.', 404);
        } catch (ApiException $e) {
            return $this->error($e->getMessage(), $e->getStatus(), $e->getDetails());
        }
    }

    protected function findEntity(mixed $id): EntityInterface
    {
        $table = $this->fetchTable();

        return $table->find()
            ->contain($this->contain)
            ->where([$table->aliasField('id') => $id])
            ->firstOrFail();
    }

    protected function persist(EntityInterface $entity): EntityInterface
    {
        if (!$this->fetchTable()->save($entity)) {
            throw new ApiException('Dados inválidos.', 422, $entity->getErrors());
        }

        return $entity;
    }

    protected function respond(mixed $data, int $status = 200): Response
    {
        return $this->getResponse()
            ->withType('json')
            ->withStatus($status)
            ->withStringBody((string)json_encode($data, JSON_UNESCAPED_UNICODE));
    }

    protected function error(string $message, int $status, array $details = []): Response
    {
        $body = ['error' => $message];
        if ($details) {
            $body['details'] = $details;
        }

        return $this->respond($body, $status);
    }
}
