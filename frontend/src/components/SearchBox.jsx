export default function SearchBox({ value, onChange, placeholder = 'Buscar…' }) {
  return (
    <input
      type="search"
      className="search-box"
      aria-label="Buscar"
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
