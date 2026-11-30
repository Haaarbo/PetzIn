import { useState } from 'react';
import { breedsApi, petsApi } from '../../api/petzin.js';
import { ErrorSummary, ProblemList } from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import { SelectField, TextField } from '../../components/Field.jsx';
import { useAsyncAction } from '../../hooks/useAsyncAction.js';
import { formatCpf } from '../../utils/format.js';

/** Permite cadastrar uma raça que ainda não está na lista, sem sair do formulário do pet. */
function BreedQuickAdd({ speciesId, onAdded }) {
  const [name, setName] = useState('');
  const create = useAsyncAction((data) => breedsApi.create(data));

  async function handleAdd() {
    const trimmed = name.trim();
    if (trimmed === '') return;

    const { ok, value } = await create.run({ species_id: Number(speciesId), name_breed: trimmed });
    if (ok) {
      setName('');
      onAdded(value);
    }
  }

  return (
    <details>
      <summary>A raça não está na lista?</summary>
      <ErrorSummary error={create.error} />
      <div className="phone-row">
        <input
          aria-label="Nome da nova raça"
          placeholder="Nome da nova raça"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              handleAdd();
            }
          }}
        />
        <Button variant="secondary" pending={create.pending} onClick={handleAdd}>
          Adicionar raça
        </Button>
      </div>
    </details>
  );
}

/** Cadastro e edição de pet. `pet` é null quando se está criando um pet novo. */
export default function PetForm({ pet, owners, species, onSpeciesChanged, onSaved, onCancel }) {
  const [form, setForm] = useState(() => ({
    owners_id: pet ? String(pet.owners_id) : '',
    species_id: pet ? String(pet.breed.species_id) : '',
    breeds_id: pet ? String(pet.breeds_id) : '',
    name_pet: pet?.name_pet ?? '',
  }));
  const [problems, setProblems] = useState([]);
  const save = useAsyncAction((data) => (pet ? petsApi.update(pet.id, data) : petsApi.create(data)));
  const fieldErrors = save.error?.fieldErrors ?? {};

  const breeds = species.find((item) => String(item.id) === form.species_id)?.breeds ?? [];
  const ownerOptions = owners.map((owner) => ({
    value: String(owner.id),
    label: `${owner.name_owner} (${formatCpf(owner.cpf)})`,
  }));
  const speciesOptions = species.map((item) => ({ value: String(item.id), label: item.name_specie }));
  const breedOptions = breeds.map((breed) => ({ value: String(breed.id), label: breed.name_breed }));

  const setField = (name) => (event) => setForm({ ...form, [name]: event.target.value });

  function handleSpeciesChange(event) {
    setForm({ ...form, species_id: event.target.value, breeds_id: '' });
  }

  function handleBreedAdded(breed) {
    onSpeciesChanged();
    setForm((current) => ({ ...current, breeds_id: String(breed.id) }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const found = [];
    if (form.name_pet.trim() === '') found.push('Informe o nome do pet.');
    if (!form.owners_id) found.push('Selecione o dono.');
    if (!form.species_id) found.push('Selecione a espécie.');
    if (!form.breeds_id) found.push('Selecione a raça.');
    setProblems(found);
    if (found.length > 0) return;

    const { ok } = await save.run({
      owners_id: Number(form.owners_id),
      breeds_id: Number(form.breeds_id),
      name_pet: form.name_pet.trim(),
    });
    if (ok) onSaved();
  }

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      <h2>{pet ? 'Editar pet' : 'Novo pet'}</h2>
      <ProblemList problems={problems} />
      <ErrorSummary error={save.error} />

      <div className="form-grid">
        <TextField
          label="Nome do pet"
          autoComplete="off"
          value={form.name_pet}
          invalid={Boolean(fieldErrors.name_pet)}
          onChange={setField('name_pet')}
        />
        <SelectField
          label="Dono"
          searchable
          placeholder="Selecione…"
          options={ownerOptions}
          value={form.owners_id}
          invalid={Boolean(fieldErrors.owners_id)}
          onChange={setField('owners_id')}
        />
        <SelectField
          label="Espécie"
          searchable
          placeholder="Selecione…"
          options={speciesOptions}
          value={form.species_id}
          onChange={handleSpeciesChange}
        />
        <SelectField
          label="Raça"
          searchable
          placeholder={form.species_id ? 'Selecione…' : 'Escolha a espécie primeiro'}
          options={breedOptions}
          value={form.breeds_id}
          disabled={!form.species_id}
          invalid={Boolean(fieldErrors.breeds_id)}
          onChange={setField('breeds_id')}
        />
      </div>

      {form.species_id && <BreedQuickAdd speciesId={form.species_id} onAdded={handleBreedAdded} />}

      <div className="form-actions">
        <Button type="submit" pending={save.pending}>
          Salvar
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
