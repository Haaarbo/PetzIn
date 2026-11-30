import { useState } from 'react';
import { kennelsApi, reservationsApi } from '../../api/petzin.js';
import Alert, { ErrorSummary, ProblemList } from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import { SelectField, TextField } from '../../components/Field.jsx';
import { useAsyncAction } from '../../hooks/useAsyncAction.js';
import { useResource } from '../../hooks/useResource.js';
import { countNights, formatCurrency } from '../../utils/format.js';

/** Um dono pode colocar até dois pets no mesmo canil. */
const MAX_PETS = 2;

export default function ReservationForm({ owners, onSaved, onCancel }) {
  const [form, setForm] = useState({ ownerId: '', petIds: [], checkin: '', checkout: '', kennelId: '' });
  const [problems, setProblems] = useState([]);
  const save = useAsyncAction((payload) => reservationsApi.create(payload));
  const fieldErrors = save.error?.fieldErrors ?? {};

  // Assim que as duas datas formam um período válido, consulta os canis livres nele.
  const nights = countNights(form.checkin, form.checkout);
  const kennels = useResource(
    () => (nights > 0 ? kennelsApi.available(form.checkin, form.checkout) : Promise.resolve([])),
    [form.checkin, form.checkout],
  );

  const owner = owners.find((item) => String(item.id) === form.ownerId);
  const pets = owner?.pets ?? [];
  const freeKennels = kennels.data ?? [];
  const chosenKennel = freeKennels.find((kennel) => String(kennel.id) === form.kennelId) ?? null;
  const pricedKennel = chosenKennel ?? freeKennels[0] ?? null;
  const hotelFull = nights > 0 && !kennels.loading && !kennels.error && freeKennels.length === 0;

  const ownerOptions = owners.map((item) => ({ value: String(item.id), label: item.name_owner }));
  const kennelOptions = freeKennels.map((kennel) => ({
    value: String(kennel.id),
    label: `Canil ${kennel.id} · ${formatCurrency(kennel.daily_rate)} por dia`,
  }));

  const setField = (name) => (event) => setForm({ ...form, [name]: event.target.value });

  function handleOwnerChange(event) {
    setForm({ ...form, ownerId: event.target.value, petIds: [] });
  }

  function togglePet(petId) {
    const selected = form.petIds.includes(petId)
      ? form.petIds.filter((id) => id !== petId)
      : [...form.petIds, petId];
    setForm({ ...form, petIds: selected });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const found = [];
    if (!form.ownerId) found.push('Selecione o dono.');
    if (form.petIds.length === 0) found.push('Selecione pelo menos um pet.');
    if (nights <= 0) found.push('A data de saída deve ser posterior à data de entrada.');
    if (hotelFull) found.push('Hotel lotado: não há canil livre nesse período.');
    setProblems(found);
    if (found.length > 0) return;

    // Sem canil escolhido, a API usa o primeiro canil livre.
    const payload = { pet_ids: form.petIds, checkin: form.checkin, checkout: form.checkout };
    if (chosenKennel) payload.kennels_id = chosenKennel.id;

    const { ok } = await save.run(payload);
    if (ok) onSaved();
  }

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate>
      <h2>Nova reserva</h2>
      <ProblemList problems={problems} />
      <ErrorSummary error={save.error} />

      <SelectField
        label="Dono"
        searchable
        placeholder="Selecione o dono…"
        options={ownerOptions}
        value={form.ownerId}
        onChange={handleOwnerChange}
      />

      {owner && (
        <div className="field">
          <span className="legend">Pets (até {MAX_PETS}, do mesmo dono)</span>
          {pets.length === 0 ? (
            <p className="muted">Este dono ainda não tem pets. Cadastre na aba Pets.</p>
          ) : (
            <div className="checks">
              {pets.map((pet) => {
                const checked = form.petIds.includes(pet.id);
                return (
                  <label key={pet.id}>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!checked && form.petIds.length >= MAX_PETS}
                      onChange={() => togglePet(pet.id)}
                    />
                    {pet.name_pet}
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="form-grid">
        <TextField
          label="Entrada"
          type="date"
          value={form.checkin}
          invalid={Boolean(fieldErrors.checkin)}
          onChange={setField('checkin')}
        />
        <TextField
          label="Saída"
          type="date"
          min={form.checkin}
          value={form.checkout}
          invalid={Boolean(fieldErrors.checkout)}
          onChange={setField('checkout')}
        />
      </div>

      {form.checkin && form.checkout && nights <= 0 && (
        <p className="muted">A data de saída deve ser posterior à data de entrada.</p>
      )}

      {hotelFull && <Alert>Hotel lotado: não há canil livre nesse período.</Alert>}

      {nights > 0 && !hotelFull && (
        <>
          <SelectField
            label="Canil"
            placeholder="Automático (primeiro canil livre)"
            options={kennelOptions}
            value={chosenKennel ? String(chosenKennel.id) : ''}
            invalid={Boolean(fieldErrors.kennels_id)}
            onChange={setField('kennelId')}
            hint={
              kennels.loading
                ? 'Consultando canis livres…'
                : `${freeKennels.length} ${freeKennels.length === 1 ? 'canil livre' : 'canis livres'} nesse período`
            }
          />
          {pricedKennel && (
            <p>
              Total estimado: <strong>{formatCurrency(nights * Number(pricedKennel.daily_rate))}</strong> (
              {nights} {nights === 1 ? 'diária' : 'diárias'} × {formatCurrency(pricedKennel.daily_rate)})
            </p>
          )}
        </>
      )}

      <div className="form-actions">
        <Button type="submit" pending={save.pending}>
          Reservar
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
