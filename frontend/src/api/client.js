const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

const DEFAULT_MESSAGES = {
  400: 'Requisição inválida.',
  404: 'Registro não encontrado.',
  409: 'Esta operação conflita com dados existentes.',
  422: 'Dados inválidos.',
};

export class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// aceita o formato plano da API e o aninhado do CakePHP ({ cpf: { _empty: "msg" } })
function flattenErrors(details, prefix = '') {
  const flat = {};

  Object.entries(details ?? {}).forEach(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;

    if (typeof value === 'string') {
      flat[path] = value;
      return;
    }
    if (!value || typeof value !== 'object') return;

    const message = Object.values(value).find((item) => typeof item === 'string');
    if (message) flat[path] = message;

    const nested = Object.entries(value).filter(([, item]) => item && typeof item === 'object');
    Object.assign(flat, flattenErrors(Object.fromEntries(nested), path));
  });

  return flat;
}

function toApiError(status, payload) {
  const message = payload?.error ?? DEFAULT_MESSAGES[status] ?? 'Erro inesperado no servidor. Tente novamente.';
  return new ApiError(status, message, flattenErrors(payload?.details));
}

function buildUrl(path, params) {
  const query = new URLSearchParams(
    Object.entries(params ?? {}).filter(([, value]) => value !== undefined && value !== ''),
  ).toString();

  return `${BASE_URL}${path}${query ? `?${query}` : ''}`;
}

export async function request(path, { method = 'GET', params, body } = {}) {
  let response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Não foi possível conectar à API. Verifique se ela está no ar.');
  }

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => null);
  if (!response.ok) throw toApiError(response.status, payload);

  return payload;
}
