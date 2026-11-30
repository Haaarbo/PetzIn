import { request } from './client.js';

const unwrap = (response) => response.data;

function resource(path) {
  return {
    list: (params) => request(path, { params }).then(unwrap),
    get: (id) => request(`${path}/${id}`).then(unwrap),
    create: (body) => request(path, { method: 'POST', body }).then(unwrap),
    update: (id, body) => request(`${path}/${id}`, { method: 'PATCH', body }).then(unwrap),
    remove: (id) => request(`${path}/${id}`, { method: 'DELETE' }),
  };
}

export const ownersApi = resource('/owners');
export const phonesApi = resource('/phones');
export const speciesApi = resource('/species');
export const breedsApi = resource('/breeds');
export const reservationsApi = {
  ...resource('/reservations'),
  cancel: (id) => request(`/reservations/${id}/cancel`, { method: 'POST' }).then(unwrap),
};

export const petsApi = {
  ...resource('/pets'),
  history: (id) => request(`/pets/${id}/reservations`),
};

export const kennelsApi = {
  ...resource('/kennels'),
  available: (checkin, checkout) => request('/kennels/available', { params: { checkin, checkout } }).then(unwrap),
};
