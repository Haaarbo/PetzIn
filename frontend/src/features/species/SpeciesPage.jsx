import { useState } from 'react';
import { ApiError } from '../../api/client.js';
import { speciesApi } from '../../api/petzin.js';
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
import SpeciesForm from './SpeciesForm.jsx';

async function removeSpecies(species, confirm) {
  if (species.breeds.length > 0) {
    throw new ApiError(
      409,
      `${species.name_specie} tem raças cadastradas. Exclua as raças antes de excluir a espécie.`,
    );
  }
  const confirmed = await confirm({
    title: 'Excluir espécie?',
    message: `A espécie ${species.name_specie} será excluída. Esta ação não pode ser desfeita.`,
    confirmLabel: 'Excluir',
    variant: 'danger',
  });
  if (!confirmed) return false;

  await speciesApi.remove(species.id);

  return true;
}

const speciesSearchText = (species) => species.name_specie;

export default function SpeciesPage() {
  const species = useResource(speciesApi.list);
  const [editing, setEditing] = useState(null);
  const confirm = useConfirm();
  const removal = useAsyncAction((species) => removeSpecies(species, confirm));

  const list = [...(species.data ?? [])].sort((a, b) => a.name_specie.localeCompare(b.name_specie));
  const paged = usePagedList(list, speciesSearchText);

  let emptyMessage = null;
  if (list.length === 0) emptyMessage = 'Nenhuma espécie cadastrada.';
  else if (paged.totalItems === 0) emptyMessage = 'Nenhuma espécie encontrada para a busca.';

  function openForm(item) {
    removal.reset();
    setEditing({ species: item });
  }

  function handleSaved() {
    setEditing(null);
    species.reload();
  }

  async function handleRemove(item) {
    const { ok, value } = await removal.run(item);
    if (ok && value) species.reload();
  }

  return (
    <>
      <PageHeader title="Espécies" action={<Button onClick={() => openForm(null)}>Nova espécie</Button>} />

      {editing && (
        <SpeciesForm
          key={editing.species?.id ?? 'new'}
          species={editing.species}
          onSaved={handleSaved}
          onCancel={() => setEditing(null)}
        />
      )}

      <ErrorSummary error={removal.error} />

      <AsyncContent loading={species.loading} error={species.error}>
        {list.length > 0 && (
          <div className="toolbar">
            <SearchBox value={paged.query} onChange={paged.setQuery} placeholder="Buscar espécie" />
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
                    <th>Espécie</th>
                    <th>Raças cadastradas</th>
                    <th aria-label="Ações" />
                  </tr>
                </thead>
                <tbody>
                  {paged.pageItems.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name_specie}</td>
                      <td>{item.breeds.length}</td>
                      <td>
                        <div className="actions">
                          <Button variant="secondary" className="btn--small" onClick={() => openForm(item)}>
                            Editar
                          </Button>
                          <Button
                            variant="danger"
                            className="btn--small"
                            pending={removal.pending}
                            onClick={() => handleRemove(item)}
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
