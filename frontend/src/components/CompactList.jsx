/**
 * Mostra só os primeiros itens de uma lista e um selo "+N" com a quantidade dos demais.
 * Passando o mouse sobre o selo aparece a lista completa.
 */
export default function CompactList({ items, visible = 1, empty = '—' }) {
  if (items.length === 0) return empty;

  const hidden = items.length - visible;

  return (
    <>
      {items.slice(0, visible).join(', ')}
      {hidden > 0 && (
        <span className="badge" title={items.join('\n')}>
          +{hidden}
        </span>
      )}
    </>
  );
}
