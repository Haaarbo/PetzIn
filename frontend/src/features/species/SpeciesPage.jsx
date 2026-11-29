import { useState } from 'react';
import { ApiError } from '../../api/client.js';
import { speciesApi } from '../../api/petzin.js';
import { ErrorSummary } from '../../components/Alert.jsx';
import AsyncContent from '../../components/AsyncContent.jsx';
import Button from '../../components/Button.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { useAsyncAction } from '../../hooks/useAsyncAction.js';
import { useResource } from '../../hooks/useResource.js';
import SpeciesForm from './SpeciesForm.jsx';

/** Exclui a espécie, desde que ela não tenha raças. Devolve false se o usuário desistir. */
async function removeSpecies(species) {
  if (species.breeds.length > 0) {
    throw new ApiError(
      409,
      `${species.name_specie} tem raças cadastradas. Exclua as raças antes de excluir a espécie.`,
    );
  }
  if (!window.confirm(`Excluir a espécie ${species.name_specie}?`)) return false;

  await speciesApi.remove(species.id);

  return true;
}

export default function SpeciesPage() {
  const species = useResource(speciesApi.list);
  const [editing, setEditing] = useState(null);
  const removal = useAsyncAction(removeSpecies);

  const list = [...(species.data ?? [])].sort((a, b) => a.name_specie.localeCompare(b.name_specie));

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
        {list.length === 0 ? (
          <p className="muted">Nenhuma espécie cadastrada.</p>
        ) : (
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
                {list.map((item) => (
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
        )}
      </AsyncContent>
    </>
  );
}
