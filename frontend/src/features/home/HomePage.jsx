import { Link } from 'react-router-dom';
import { kennelsApi, ownersApi, petsApi, reservationsApi } from '../../api/petzin.js';
import AsyncContent from '../../components/AsyncContent.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import { useResource } from '../../hooks/useResource.js';
import { addDaysIso, formatDate, todayIso } from '../../utils/format.js';

/** Quantos dias à frente a lista de próximas entradas mostra. */
const UPCOMING_DAYS = 7;

function StatCard({ to, value, label }) {
  return (
    <Link to={to} className="stat">
      <span className="stat__value">{value}</span>
      <span className="stat__label">{label}</span>
    </Link>
  );
}

function ReservationList({ reservations, emptyMessage }) {
  if (reservations.length === 0) return <p className="muted">{emptyMessage}</p>;

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Pets</th>
            <th>Canil</th>
            <th>Entrada</th>
            <th>Saída</th>
          </tr>
        </thead>
        <tbody>
          {reservations.map((reservation) => (
            <tr key={reservation.id}>
              <td>{reservation.pets.map((pet) => pet.name_pet).join(', ')}</td>
              <td>{reservation.kennels_id}</td>
              <td>{formatDate(reservation.checkin)}</td>
              <td>{formatDate(reservation.checkout)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function HomePage() {
  const reservations = useResource(reservationsApi.list);
  const kennels = useResource(kennelsApi.list);
  const owners = useResource(ownersApi.list);
  const pets = useResource(petsApi.list);

  const loading = reservations.loading || kennels.loading || owners.loading || pets.loading;
  const error = reservations.error ?? kennels.error ?? owners.error ?? pets.error;

  const today = todayIso();
  const lastDay = addDaysIso(today, UPCOMING_DAYS);
  const all = reservations.data ?? [];

  // Hospedado hoje: já entrou e ainda não saiu (o dia da saída já está livre).
  const staying = all
    .filter((reservation) => reservation.checkin <= today && today < reservation.checkout)
    .sort((a, b) => a.checkout.localeCompare(b.checkout));
  const upcoming = all
    .filter((reservation) => reservation.checkin > today && reservation.checkin <= lastDay)
    .sort((a, b) => a.checkin.localeCompare(b.checkin));

  const occupiedKennels = new Set(staying.map((reservation) => reservation.kennels_id)).size;
  const petsStaying = new Set(staying.flatMap((reservation) => reservation.pets.map((pet) => pet.id))).size;

  return (
    <>
      <PageHeader title="Início" />

      <AsyncContent loading={loading} error={error}>
        <div className="stats">
          <StatCard
            to="/reservas"
            value={`${occupiedKennels} de ${(kennels.data ?? []).length}`}
            label="canis ocupados hoje"
          />
          <StatCard to="/reservas" value={petsStaying} label="pets hospedados hoje" />
          <StatCard to="/pets" value={(pets.data ?? []).length} label="pets cadastrados" />
          <StatCard to="/donos" value={(owners.data ?? []).length} label="donos cadastrados" />
        </div>

        <section className="section">
          <h2>Hospedados agora</h2>
          <ReservationList reservations={staying} emptyMessage="Nenhum pet hospedado hoje." />
        </section>

        <section className="section">
          <h2>Próximas entradas (próximos {UPCOMING_DAYS} dias)</h2>
          <ReservationList reservations={upcoming} emptyMessage="Nenhuma entrada prevista." />
        </section>
      </AsyncContent>
    </>
  );
}
