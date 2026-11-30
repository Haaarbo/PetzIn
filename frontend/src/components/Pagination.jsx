import Button from './Button.jsx';

/** Total de registros e botões para trocar de página (só aparecem se houver mais de uma). */
export default function Pagination({ page, totalPages, totalItems, onPageChange }) {
  if (totalItems === 0) return null;

  return (
    <nav className="pagination" aria-label="Paginação">
      <span className="muted">
        {totalItems} {totalItems === 1 ? 'registro' : 'registros'}
      </span>
      {totalPages > 1 && (
        <div className="pagination__buttons">
          <Button variant="secondary" className="btn--small" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            Anterior
          </Button>
          <span>
            Página {page} de {totalPages}
          </span>
          <Button
            variant="secondary"
            className="btn--small"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Próxima
          </Button>
        </div>
      )}
    </nav>
  );
}
