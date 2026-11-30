const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatCurrency = (value) => currencyFormatter.format(Number(value));

/** '2026-12-10' -> '10/12/2026'. Não passa por Date, para não sofrer com fuso horário. */
export function formatDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

/** Número de diárias (noites) entre duas datas AAAA-MM-DD. */
export function countNights(checkin, checkout) {
  if (!checkin || !checkout) return 0;
  const toDay = (isoDate) => {
    const [year, month, day] = isoDate.split('-').map(Number);
    return Date.UTC(year, month - 1, day) / 86_400_000;
  };

  return Math.round(toDay(checkout) - toDay(checkin));
}

export const onlyDigits = (value) => String(value ?? '').replace(/\D/g, '');

/** 12345678909 -> 123.456.789-09 (também funciona enquanto o CPF ainda está sendo digitado). */
export function formatCpf(value) {
  return onlyDigits(value)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

/** 11999999999 -> (11) 99999-9999 */
export function formatPhone(value) {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/** Confere os 11 dígitos e os dois dígitos verificadores do CPF. */
export function isValidCpf(value) {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  for (let position = 9; position < 11; position += 1) {
    let sum = 0;
    for (let index = 0; index < position; index += 1) {
      sum += Number(cpf[index]) * (position + 1 - index);
    }
    if (Number(cpf[position]) !== ((sum * 10) % 11) % 10) return false;
  }

  return true;
}

/** Telefone brasileiro: DDD + 8 ou 9 dígitos. */
export const isValidPhone = (value) => /^\d{10,11}$/.test(onlyDigits(value));

/** Texto em minúsculas e sem acentos, para comparar buscas ("Raça" encontra "raca"). */
export const normalizeText = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Data de hoje no formato AAAA-MM-DD (fuso do navegador). */
export function todayIso() {
  const now = new Date();
  const pad = (number) => String(number).padStart(2, '0');

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Soma dias a uma data AAAA-MM-DD. */
export function addDaysIso(isoDate, days) {
  const [year, month, day] = isoDate.split('-').map(Number);

  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

/** Texto em minúsculas e sem acentos, para comparar buscas ("Raça" encontra "raca"). */
export const normalizeText = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
