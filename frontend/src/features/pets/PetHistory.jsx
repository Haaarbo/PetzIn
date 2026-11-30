import { petsApi } from '../../api/petzin.js';
import AsyncContent from '../../components/AsyncContent.jsx';
import Button from '../../components/Button.jsx';
import { useResource } from '../../hooks/useResource.js';
import { countNights, formatCurrency, formatDate } from '../../utils/format.js';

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
                  <th>Situação</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((reservation) => (
                  <tr key={reservation.id} className={reservation.canceled_at ? 'row--canceled' : undefined}>
                    <td>{formatDate(reservation.checkin)}</td>
                    <td>{formatDate(reservation.checkout)}</td>
                    <td>{reservation.kennels_id}</td>
                    <td>{countNights(reservation.checkin, reservation.checkout)}</td>
                    <td>{formatCurrency(reservation.total_amount)}</td>
                    <td>{reservation.pets.map((item) => item.name_pet).join(', ')}</td>
                    <td>
                      {reservation.canceled_at ? (
                        <span
                          className="badge badge--danger"
                          title={`Cancelada em ${formatDate(reservation.canceled_at.slice(0, 10))}`}
                        >
                          Cancelada
                        </span>
                      ) : (
                        'Ativa'
                      )}
                    </td>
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
