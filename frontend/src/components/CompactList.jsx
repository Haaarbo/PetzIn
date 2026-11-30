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
