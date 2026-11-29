import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import PageHeader from './components/PageHeader.jsx';
import BreedsPage from './features/breeds/BreedsPage.jsx';
import HomePage from './features/home/HomePage.jsx';
import OwnersPage from './features/owners/OwnersPage.jsx';
import PetsPage from './features/pets/PetsPage.jsx';
import ReservationsPage from './features/reservations/ReservationsPage.jsx';
import SpeciesPage from './features/species/SpeciesPage.jsx';

function NotFound() {
  return <PageHeader title="Página não encontrada" />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="reservas" element={<ReservationsPage />} />
        <Route path="pets" element={<PetsPage />} />
        <Route path="donos" element={<OwnersPage />} />
        <Route path="especies" element={<SpeciesPage />} />
        <Route path="racas" element={<BreedsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
