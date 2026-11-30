import { useState } from 'react';
import { breedsApi } from '../../api/petzin.js';
import { ErrorSummary, ProblemList } from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import { SelectField, TextField } from '../../components/Field.jsx';
import { useAsyncAction } from '../../hooks/useAsyncAction.js';

/** Cadastro e edição de raça. `breed` é null quando se está criando uma raça nova. */
export default function BreedForm({ breed, species, defaultSpeciesId, onSaved, onCancel }) {
  const [form, setForm] = useState({
    species_id: breed ? String(breed.species_id) : defaultSpeciesId,
    name_breed: breed?.name_breed ?? '',
  });
  const [problems, setProblems] = useState([]);
  const save = useAsyncAction((data) => (breed ? breedsApi.update(breed.id, data) : breedsApi.create(data)));
  const fieldErrors = save.error?.fieldErrors ?? {};

  const speciesOptions = species.map((item) => ({ value: String(item.id), label: item.name_specie }));

  async function handleSubmit(event) {
    event.preventDefault();

    const found = [];
    if (!form.species_id) found.push('Selecione a espécie.');
    if (form.name_breed.trim() === '') found.push('Informe o nome da raça.');
    setProblems(found);
    if (found.length > 0) return;

    const { ok } = await save.run({ species_id: Number(form.species_id), name_breed: form.name_breed.trim() });
    if (ok) onSaved();
  }

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      <h2>{breed ? 'Editar raça' : 'Nova raça'}</h2>
      <ProblemList problems={problems} />
      <ErrorSummary error={save.error} />

      <div className="form-grid">
        <SelectField
          label="Espécie"
          searchable
          placeholder="Selecione…"
          options={speciesOptions}
          value={form.species_id}
          invalid={Boolean(fieldErrors.species_id)}
          onChange={(event) => setForm({ ...form, species_id: event.target.value })}
        />
        <TextField
          label="Nome da raça"
          autoComplete="off"
          value={form.name_breed}
          invalid={Boolean(fieldErrors.name_breed)}
          onChange={(event) => setForm({ ...form, name_breed: event.target.value })}
        />
      </div>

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
