import Button from '../../components/Button.jsx';
import { formatPhone } from '../../utils/format.js';
import { newPhone } from './ownerModel.js';

/** Máximo de telefones por dono no formulário. */
const MAX_PHONES = 5;

/** Lista editável de telefones de um dono (vários por dono). */
export default function PhonesField({ phones, onChange }) {
  const update = (key, value) =>
    onChange(phones.map((phone) => (phone.key === key ? { ...phone, phone_number: formatPhone(value) } : phone)));
  const remove = (key) => onChange(phones.filter((phone) => phone.key !== key));

  return (
    <div className="field">
      <span className="legend">Telefones</span>
      {phones.map((phone, index) => (
        <div className="phone-row" key={phone.key}>
          <input
            aria-label={`Telefone ${index + 1}`}
            inputMode="tel"
            placeholder="(00) 00000-0000"
            value={phone.phone_number}
            onChange={(event) => update(phone.key, event.target.value)}
          />
          <Button variant="secondary" onClick={() => remove(phone.key)}>
            Remover
          </Button>
        </div>
      ))}
      {phones.length < MAX_PHONES ? (
        <div>
          <Button variant="secondary" onClick={() => onChange([...phones, newPhone()])}>
            Adicionar telefone
          </Button>
        </div>
      ) : (
        <small className="muted">Limite de {MAX_PHONES} telefones por dono.</small>
      )}
    </div>
  );
}
