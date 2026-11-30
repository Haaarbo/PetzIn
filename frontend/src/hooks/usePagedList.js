import { useMemo, useState } from 'react';
import { normalizeText } from '../utils/format.js';

const PAGE_SIZE = 10;

/**
 * Busca e paginação feitas no navegador sobre uma lista já carregada.
 * searchText(item) devolve o texto em que a busca procura (sem diferenciar maiúsculas e acentos).
 */
export function usePagedList(items, searchText, pageSize = PAGE_SIZE) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const wanted = normalizeText(query).trim();
    if (wanted === '') return items;

    return items.filter((item) => normalizeText(searchText(item)).includes(wanted));
  }, [items, query, searchText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;

  return {
    query,
    setQuery: (value) => {
      setQuery(value);
      setPage(1);
    },
    page: currentPage,
    setPage,
    totalPages,
    totalItems: filtered.length,
    pageItems: filtered.slice(start, start + pageSize),
  };
}
