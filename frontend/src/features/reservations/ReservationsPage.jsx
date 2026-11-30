import { useState } from 'react';
import { ownersApi, reservationsApi } from '../../api/petzin.js';
import { ErrorSummary } from '../../components/Alert.jsx';
import AsyncContent from '../../components/AsyncContent.jsx';
import Button from '../../components/Button.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Pagination from '../../components/Pagination.jsx';
import SearchBox from '../../components/SearchBox.jsx';
import { useAsyncAction } from '../../hooks/useAsyncAction.js';
import { useConfirm } from '../../hooks/useConfirm.js';
import { usePagedList } from '../../hooks/usePagedList.js';
import { useResource } from '../../hooks/useResource.js';
import { countNights, formatCurrency, formatDate } from '../../utils/format.js';
import ReservationForm from './ReservationForm.jsx';

async function cancelReservation(reservation, confirm) {
  const confirmed = await confirm({
    title: 'Cancelar reserva?',
    message: 'A reserva continua no histórico, marcada como cancelada, e o canil fica livre.',
    confirmLabel: 'Cancelar reserva',
    variant: 'danger',
  });
  if (!confirmed) return false;

  await reservationsApi.cancel(reservation.id);

  return true;
}

export default function ReservationsPage() {
  const reservations = useResource(reservationsApi.list);
  const owners = useResource(ownersApi.list);
  const [creating, setCreating] = useState(false);
  const confirm = useConfirm();
  const cancellation = useAsyncAction((reservation) => cancelReservation(reservation, confirm));

  const list = [...(reservations.data ?? [])].sort((a, b) => b.checkin.localeCompare(a.checkin));
  const ownerNames = new Map((owners.data ?? []).map((owner) => [owner.id, owner.name_owner]));

  const searchText = (reservation) =>
    [
      ...reservation.pets.map((pet) => pet.name_pet),
      ownerNames.get(reservation.pets[0]?.owners_id),
      formatDate(reservation.checkin),
      formatDate(reservation.checkout),
      `canil ${reservation.kennels_id}`,
      reservation.canceled_at ? 'cancelada' : 'ativa',
    ].join(' ');
  const paged = usePagedList(list, searchText);

  let emptyMessage = null;
  if (list.length === 0) emptyMessage = 'Nenhuma reserva cadastrada.';
  else if (paged.totalItems === 0) emptyMessage = 'Nenhuma reserva encontrada para a busca.';

  function openForm() {
    cancellation.reset();
    setCreating(true);
  }

  function handleSaved() {
    setCreating(false);
    reservations.reload();
  }

  async function handleCancel(reservation) {
    const { ok, value } = await cancellation.run(reservation);
    if (ok && value) reservations.reload();
  }

  return (
    <>
      <PageHeader title="Reservas" action={<Button onClick={openForm}>Nova reserva</Button>} />

      <ErrorSummary error={owners.error} />

      {creating && owners.data && (
        <ReservationForm owners={owners.data} onSaved={handleSaved} onCancel={() => setCreating(false)} />
      )}

      <ErrorSummary error={cancellation.error} />

      <AsyncContent loading={reservations.loading} error={reservations.error}>
        {list.length > 0 && (
          <div className="toolbar">
            <SearchBox
              value={paged.query}
              onChange={paged.setQuery}
              placeholder="Buscar por pet, dono, data ou canil"
            />
          </div>
        )}

        {emptyMessage ? (
          <p className="muted">{emptyMessage}</p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Pets</th>
                    <th>Canil</th>
                    <th>Entrada</th>
                    <th>Saída</th>
                    <th>Diárias</th>
                    <th>Total</th>
                    <th>Situação</th>
                    <th aria-label="Ações" />
                  </tr>
                </thead>
                <tbody>
                  {paged.pageItems.map((reservation) => (
                    <tr key={reservation.id} className={reservation.canceled_at ? 'row--canceled' : undefined}>
                      <td>
                        {reservation.pets.map((pet) => pet.name_pet).join(', ')}
                        <br />
                        <span className="muted">{ownerNames.get(reservation.pets[0]?.owners_id)}</span>
                      </td>
                      <td>{reservation.kennels_id}</td>
                      <td>{formatDate(reservation.checkin)}</td>
                      <td>{formatDate(reservation.checkout)}</td>
                      <td>{countNights(reservation.checkin, reservation.checkout)}</td>
                      <td>{formatCurrency(reservation.total_amount)}</td>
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
                      <td>
                        <div className="actions">
                          {!reservation.canceled_at && (
                            <Button
                              variant="danger"
                              className="btn--small"
                              pending={cancellation.pending}
                              onClick={() => handleCancel(reservation)}
                            >
                              Cancelar
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={paged.page}
              totalPages={paged.totalPages}
              totalItems={paged.totalItems}
              onPageChange={paged.setPage}
            />
          </>
        )}
      </AsyncContent>
    </>
  );
}
