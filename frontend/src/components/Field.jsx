import { useEffect, useId, useRef, useState } from 'react';
import { normalizeText } from '../utils/format.js';

export function TextField({ label, hint, invalid = false, ...inputProps }) {
  const id = useId();

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={invalid || undefined} {...inputProps} />
      {hint && <small className="muted">{hint}</small>}
    </div>
  );
}

function Combobox({ id, options, value, onChange, placeholder, disabled, invalid }) {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef(null);
  const listId = `${id}-list`;

  const selected = options.find((option) => option.value === value);
  const wanted = normalizeText(query).trim();
  const visible = editing ? options.filter((option) => normalizeText(option.label).includes(wanted)) : options;

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  function close() {
    setOpen(false);
    setEditing(false);
    setQuery('');
  }

  function choose(option) {
    onChange({ target: { value: option.value } });
    close();
  }

  function handleFocus(event) {
    event.target.select();
    setActive(Math.max(options.findIndex((option) => option.value === value), 0));
    setOpen(true);
  }

  function handleChange(event) {
    const typed = event.target.value;
    setQuery(typed);
    setEditing(true);
    setOpen(true);
    setActive(0);
    if (typed === '' && value !== '') onChange({ target: { value: '' } });
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive((current) => Math.min(current + 1, Math.max(visible.length - 1, 0)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, 0));
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      if (visible[active]) choose(visible[active]);
    } else if (event.key === 'Escape') {
      close();
    }
  }

  return (
    <div className="combobox">
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && visible[active] ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        placeholder={placeholder}
        disabled={disabled}
        value={editing ? query : (selected?.label ?? '')}
        onChange={handleChange}
        onFocus={handleFocus}
        onClick={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        onBlur={close}
      />
      {open && !disabled && (
        <ul
          className="combobox__list"
          id={listId}
          role="listbox"
          ref={listRef}
          onMouseDown={(event) => event.preventDefault()}
        >
          {visible.length === 0 ? (
            <li className="combobox__empty">Nenhum resultado</li>
          ) : (
            visible.map((option, index) => (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={option.value === value}
                className={index === active ? 'combobox__option combobox__option--active' : 'combobox__option'}
                onMouseDown={() => choose(option)}
                onMouseEnter={() => setActive(index)}
              >
                {option.label}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

export function SelectField({ label, hint, invalid = false, searchable = false, placeholder, options, ...selectProps }) {
  const id = useId();

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {searchable ? (
        <Combobox
          id={id}
          options={options}
          value={selectProps.value}
          onChange={selectProps.onChange}
          placeholder={placeholder}
          disabled={selectProps.disabled}
          invalid={invalid}
        />
      ) : (
        <select id={id} aria-invalid={invalid || undefined} {...selectProps}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
      {hint && <small className="muted">{hint}</small>}
    </div>
  );
}
