import { useState } from 'react';
import { ApiError } from '../../api/client.js';
import { breedsApi, petsApi, speciesApi } from '../../api/petzin.js';
import { ErrorSummary } from '../../components/Alert.jsx';
import AsyncContent from '../../components/AsyncContent.jsx';
import Button from '../../components/Button.jsx';
import { SelectField } from '../../components/Field.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { useAsyncAction } from '../../hooks/useAsyncAction.js';
import { useResource } from '../../hooks/useResource.js';
import BreedForm from './BreedForm.jsx';

/** Exclui a raça, desde que nenhum pet use ela. Devolve false se o usuário desistir. */
async function removeBreed(breed) {
  const pets = await petsApi.list({ breeds_id: breed.id });
  if (pets.length > 0) {
    throw new ApiError(409, `Existem pets da raça ${breed.name_breed}. Altere ou exclua os pets antes de excluir a raça.`);
  }
  if (!window.confirm(`Excluir a raça ${breed.name_breed}?`)) return false;

  await breedsApi.remove(breed.id);

  return true;
}

export default function BreedsPage() {
  const [speciesFilter, setSpeciesFilter] = useState('');
  const species = useResource(speciesApi.list);
  const breeds = useResource(() => breedsApi.list({ species_id: speciesFilter }), [speciesFilter]);
  const [editing, setEditing] = useState(null);
  const removal = useAsyncAction(removeBreed);

  const list = [...(breeds.data ?? [])].sort((a, b) => a.name_breed.localeCompare(b.name_breed));
  const speciesOptions = (species.data ?? []).map((item) => ({ value: String(item.id), label: item.name_specie }));

  function openForm(breed) {
    removal.reset();
    setEditing({ breed });
  }

  function handleSaved() {
    setEditing(null);
    breeds.reload();
  }

  async function handleRemove(breed) {
    const { ok, value } = await removal.run(breed);
    if (ok && value) breeds.reload();
  }

  return (
    <>
      <PageHeader title="Raças" action={<Button onClick={() => openForm(null)}>Nova raça</Button>} />

      <ErrorSummary error={species.error} />

      {editing && species.data && (
        <BreedForm
          key={editing.breed?.id ?? 'new'}
          breed={editing.breed}
          species={species.data}
          defaultSpeciesId={speciesFilter}
          onSaved={handleSaved}
          onCancel={() => setEditing(null)}
        />
      )}

      <SelectField
        label="Filtrar por espécie"
        placeholder="Todas as espécies"
        options={speciesOptions}
        value={speciesFilter}
        onChange={(event) => setSpeciesFilter(event.target.value)}
      />

      <ErrorSummary error={removal.error} />

      <AsyncContent loading={breeds.loading} error={breeds.error}>
        {list.length === 0 ? (
          <p className="muted">Nenhuma raça cadastrada.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Raça</th>
                  <th>Espécie</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {list.map((breed) => (
                  <tr key={breed.id}>
                    <td>{breed.name_breed}</td>
                    <td>{breed.species.name_specie}</td>
                    <td>
                      <div className="actions">
                        <Button variant="secondary" className="btn--small" onClick={() => openForm(breed)}>
                          Editar
                        </Button>
                        <Button
                          variant="danger"
                          className="btn--small"
                          pending={removal.pending}
                          onClick={() => handleRemove(breed)}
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
