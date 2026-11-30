import { ErrorSummary } from './Alert.jsx';

export default function AsyncContent({ loading, error, children }) {
  if (loading) return <p className="muted">Carregando…</p>;
  if (error) return <ErrorSummary error={error} />;

  return children;
}
