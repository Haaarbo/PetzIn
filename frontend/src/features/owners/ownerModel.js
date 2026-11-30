import { ownersApi, phonesApi } from '../../api/petzin.js';
import { formatCpf, formatPhone, isValidCpf, isValidPhone, onlyDigits } from '../../utils/format.js';

let nextKey = 0;

/**
 * Telefone no formulário. `key` identifica a linha na tela;
 * `id` só existe para telefones que já estão salvos no banco.
 */
export function newPhone(data = {}) {
  nextKey += 1;
  return { key: nextKey, id: null, phone_number: '', ...data };
}

/** Valores iniciais do formulário: vazios para um dono novo, ou os dados do dono sendo editado. */
export function toFormState(owner) {
  return {
    name_owner: owner?.name_owner ?? '',
    cpf: formatCpf(owner?.cpf),
    phones: owner?.phones?.length
      ? owner.phones.map((phone) => newPhone({ id: phone.id, phone_number: formatPhone(phone.phone_number) }))
      : [newPhone()],
  };
}

/** Validação feita no navegador, antes de enviar. Devolve a lista de problemas encontrados. */
export function validateOwnerForm(form) {
  const problems = [];

  if (form.name_owner.trim() === '') problems.push('Informe o nome do dono.');
  if (!isValidCpf(form.cpf)) problems.push('Informe um CPF válido.');

  form.phones
    .filter((phone) => phone.phone_number.trim() !== '')
    .forEach((phone) => {
      if (!isValidPhone(phone.phone_number)) {
        problems.push(`Telefone inválido: ${phone.phone_number}. Use DDD + número.`);
      }
    });

  return problems;
}

/**
 * Salva o dono e os telefones.
 * Dono novo: um único POST com os telefones. Dono existente: altera o dono e,
 * para cada telefone, só exclui, altera ou cria o que de fato mudou.
 */
export async function saveOwner(original, form) {
  const phones = form.phones
    .map((phone) => ({ ...phone, phone_number: onlyDigits(phone.phone_number) }))
    .filter((phone) => phone.phone_number !== '');
  const data = { name_owner: form.name_owner.trim(), cpf: onlyDigits(form.cpf) };

  if (!original) {
    return ownersApi.create({ ...data, phones: phones.map(({ phone_number }) => ({ phone_number })) });
  }

  const owner = await ownersApi.update(original.id, data);

  const keptIds = new Set(phones.filter((phone) => phone.id).map((phone) => phone.id));
  const removed = original.phones.filter((phone) => !keptIds.has(phone.id));
  const changed = phones.filter(
    (phone) => phone.id && original.phones.find((saved) => saved.id === phone.id)?.phone_number !== phone.phone_number,
  );
  const added = phones.filter((phone) => !phone.id);

  await Promise.all([
    ...removed.map((phone) => phonesApi.remove(phone.id)),
    ...changed.map((phone) => phonesApi.update(phone.id, { phone_number: phone.phone_number })),
    ...added.map((phone) => phonesApi.create({ owners_id: original.id, phone_number: phone.phone_number })),
  ]);

  return owner;
}
