import { useState } from 'react';
import { ErrorSummary, ProblemList } from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import { TextField } from '../../components/Field.jsx';
import { useAsyncAction } from '../../hooks/useAsyncAction.js';
import { formatCpf } from '../../utils/format.js';
import { saveOwner, toFormState, validateOwnerForm } from './ownerModel.js';
import PhonesField from './PhonesField.jsx';

/** Cadastro e edição de dono. `owner` é null quando se está criando um dono novo. */
export default function OwnerForm({ owner, onSaved, onCancel }) {
  const [form, setForm] = useState(() => toFormState(owner));
  const [problems, setProblems] = useState([]);
  const save = useAsyncAction((data) => saveOwner(owner, data));
  const fieldErrors = save.error?.fieldErrors ?? {};

  async function handleSubmit(event) {
    event.preventDefault();

    const found = validateOwnerForm(form);
    setProblems(found);
    if (found.length > 0) return;

    const { ok } = await save.run(form);
    if (ok) onSaved();
  }

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      <h2>{owner ? 'Editar dono' : 'Novo dono'}</h2>
      <ProblemList problems={problems} />
      <ErrorSummary error={save.error} />

      <div className="form-grid">
        <TextField
          label="Nome"
          autoComplete="off"
          value={form.name_owner}
          invalid={Boolean(fieldErrors.name_owner)}
          onChange={(event) => setForm({ ...form, name_owner: event.target.value })}
        />
        <TextField
          label="CPF"
          inputMode="numeric"
          placeholder="000.000.000-00"
          value={form.cpf}
          invalid={Boolean(fieldErrors.cpf)}
          onChange={(event) => setForm({ ...form, cpf: formatCpf(event.target.value) })}
        />
      </div>

      <PhonesField phones={form.phones} onChange={(phones) => setForm({ ...form, phones })} />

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
