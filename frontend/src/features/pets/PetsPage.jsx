import { useState } from 'react';
import { ApiError } from '../../api/client.js';
import { ownersApi, petsApi, speciesApi } from '../../api/petzin.js';
import { ErrorSummary } from '../../components/Alert.jsx';
import AsyncContent from '../../components/AsyncContent.jsx';
import Button from '../../components/Button.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Pagination from '../../components/Pagination.jsx';
import SearchBox from '../../components/SearchBox.jsx';
import { useAsyncAction } from '../../hooks/useAsyncAction.js';
import { useConfirm } from '../../hooks/useConfirm.js';
import { usePagedList } from '../../hooks/usePagedList.js';
import { useResource } from '../../hooks/useResource.js';
import PetForm from './PetForm.jsx';
import PetHistory from './PetHistory.jsx';

async function removePet(pet, confirm) {
  const { data: history } = await petsApi.history(pet.id);
  if (history.length > 0) {
    throw new ApiError(409, `${pet.name_pet} tem reservas no histórico e não pode ser excluído.`);
  }
  const confirmed = await confirm({
    title: 'Excluir pet?',
    message: `${pet.name_pet} será excluído. Esta ação não pode ser desfeita.`,
    confirmLabel: 'Excluir',
    variant: 'danger',
  });
  if (!confirmed) return false;

  await petsApi.remove(pet.id);

  return true;
}

const petSearchText = (pet) =>
  [pet.name_pet, pet.owner.name_owner, pet.breed.name_breed, pet.breed.species.name_specie].join(' ');

export default function PetsPage() {
  const pets = useResource(petsApi.list);
  const owners = useResource(ownersApi.list);
  const species = useResource(speciesApi.list);
  const [editing, setEditing] = useState(null);
  const [historyPet, setHistoryPet] = useState(null);
  const confirm = useConfirm();
  const removal = useAsyncAction((pet) => removePet(pet, confirm));

  const list = pets.data ?? [];
  const paged = usePagedList(list, petSearchText);

  let emptyMessage = null;
  if (list.length === 0) emptyMessage = 'Nenhum pet cadastrado.';
  else if (paged.totalItems === 0) emptyMessage = 'Nenhum pet encontrado para a busca.';

  function openForm(pet) {
    removal.reset();
    setHistoryPet(null);
    setEditing({ pet });
  }

  function openHistory(pet) {
    removal.reset();
    setEditing(null);
    setHistoryPet(pet);
  }

  function handleSaved() {
    setEditing(null);
    pets.reload();
  }

  async function handleRemove(pet) {
    const { ok, value } = await removal.run(pet);
    if (ok && value) pets.reload();
  }

  return (
    <>
      <PageHeader title="Pets" action={<Button onClick={() => openForm(null)}>Novo pet</Button>} />

      <ErrorSummary error={owners.error ?? species.error} />

      {editing && owners.data && species.data && (
        <PetForm
          key={editing.pet?.id ?? 'new'}
          pet={editing.pet}
          owners={owners.data}
          species={species.data}
          onSpeciesChanged={species.reload}
          onSaved={handleSaved}
          onCancel={() => setEditing(null)}
        />
      )}

      {historyPet && <PetHistory key={historyPet.id} pet={historyPet} onClose={() => setHistoryPet(null)} />}

      <ErrorSummary error={removal.error} />

      <AsyncContent loading={pets.loading} error={pets.error}>
        {list.length > 0 && (
          <div className="toolbar">
            <SearchBox
              value={paged.query}
              onChange={paged.setQuery}
              placeholder="Buscar por pet, dono, raça ou espécie"
            />
          </div>
        )}

        {emptyMessage ? (
          <p className="muted">{emptyMessage}</p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Dono</th>
                    <th>Espécie e raça</th>
                    <th aria-label="Ações" />
                  </tr>
                </thead>
                <tbody>
                  {paged.pageItems.map((pet) => (
                    <tr key={pet.id}>
                      <td>{pet.name_pet}</td>
                      <td>{pet.owner.name_owner}</td>
                      <td>
                        {pet.breed.species.name_specie} · {pet.breed.name_breed}
                      </td>
                      <td>
                        <div className="actions">
                          <Button variant="secondary" className="btn--small" onClick={() => openHistory(pet)}>
                            Histórico
                          </Button>
                          <Button variant="secondary" className="btn--small" onClick={() => openForm(pet)}>
                            Editar
                          </Button>
                          <Button
                            variant="danger"
                            className="btn--small"
                            pending={removal.pending}
                            onClick={() => handleRemove(pet)}
                          >
                            Excluir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={paged.page}
              totalPages={paged.totalPages}
              totalItems={paged.totalItems}
              onPageChange={paged.setPage}
            />
          </>
        )}
      </AsyncContent>
    </>
  );
}
