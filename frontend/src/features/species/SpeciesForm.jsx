import { useState } from 'react';
import { speciesApi } from '../../api/petzin.js';
import { ErrorSummary, ProblemList } from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import { TextField } from '../../components/Field.jsx';
import { useAsyncAction } from '../../hooks/useAsyncAction.js';

/** Cadastro e edição de espécie. `species` é null quando se está criando uma espécie nova. */
export default function SpeciesForm({ species, onSaved, onCancel }) {
  const [name, setName] = useState(species?.name_specie ?? '');
  const [problems, setProblems] = useState([]);
  const save = useAsyncAction((data) => (species ? speciesApi.update(species.id, data) : speciesApi.create(data)));
  const fieldErrors = save.error?.fieldErrors ?? {};

  async function handleSubmit(event) {
    event.preventDefault();

    const found = name.trim() === '' ? ['Informe o nome da espécie.'] : [];
    setProblems(found);
    if (found.length > 0) return;

    const { ok } = await save.run({ name_specie: name.trim() });
    if (ok) onSaved();
  }

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      <h2>{species ? 'Editar espécie' : 'Nova espécie'}</h2>
      <ProblemList problems={problems} />
      <ErrorSummary error={save.error} />

      <TextField
        label="Nome da espécie"
        autoComplete="off"
        value={name}
        invalid={Boolean(fieldErrors.name_specie)}
        onChange={(event) => setName(event.target.value)}
      />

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
