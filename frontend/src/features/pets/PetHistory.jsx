import { petsApi } from '../../api/petzin.js';
import AsyncContent from '../../components/AsyncContent.jsx';
import Button from '../../components/Button.jsx';
import { useResource } from '../../hooks/useResource.js';
import { countNights, formatCurrency, formatDate } from '../../utils/format.js';

/** Histórico de hospedagens de um pet (GET /api/pets/{id}/reservations). */
export default function PetHistory({ pet, onClose }) {
  const history = useResource(() => petsApi.history(pet.id), [pet.id]);
  const reservations = history.data?.data ?? [];

  return (
    <section className="panel">
      <div className="page-header">
        <h2>Histórico de {pet.name_pet}</h2>
        <Button variant="secondary" onClick={onClose}>
          Fechar
        </Button>
      </div>

      <AsyncContent loading={history.loading} error={history.error}>
        {reservations.length === 0 ? (
          <p className="muted">Este pet ainda não tem reservas.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Entrada</th>
                  <th>Saída</th>
                  <th>Canil</th>
                  <th>Diárias</th>
                  <th>Total</th>
                  <th>Pets na reserva</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <td>{formatDate(reservation.checkin)}</td>
                    <td>{formatDate(reservation.checkout)}</td>
                    <td>{reservation.kennels_id}</td>
                    <td>{countNights(reservation.checkin, reservation.checkout)}</td>
                    <td>{formatCurrency(reservation.total_amount)}</td>
                    <td>{reservation.pets.map((item) => item.name_pet).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AsyncContent>
    </section>
  );
}
