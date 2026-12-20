import { useEffect, useId, useRef, useState } from 'react';
import { searchCities } from '../lib/api.js';

// FR-1: suggestions after 2 characters with a 300 ms debounce.
export default function SearchBar({ onSearch }) {
  const [text, setText] = useState('');
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const boxRef = useRef(null);
  const skipNext = useRef(false); // don't re-suggest after a pick or submit

  useEffect(() => {
    const q = text.trim();
    if (skipNext.current) {
      skipNext.current = false;
      return;
    }
    if (q.length < 2) {
      setItems([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const list = await searchCities(q, ctrl.signal);
        setItems(list);
        setActive(-1);
        setOpen(true);
      } catch {
        /* aborted or offline: keep old suggestions */
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [text]);

  useEffect(() => {
    const close = (e) => !boxRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const choose = (item) => {
    skipNext.current = item.name !== text;
    setText(item.name);
    setOpen(false);
    setItems([]);
    setActive(-1);
    onSearch({ q: `id:${item.id}`, label: item.name, typed: item.name });
  };

  const submit = (e) => {
    e.preventDefault();
    if (open && active >= 0 && items[active]) return choose(items[active]);
    const q = text.trim();
    if (!q) return;
    setOpen(false);
    setItems([]);
    onSearch({ q, label: q, typed: q });
  };

  const onKeyDown = (e) => {
    if (!open || !items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const showList = open && items.length > 0;

  return (
    <form className="search" role="search" onSubmit={submit} ref={boxRef}>
      <label htmlFor="city" className="sr-only">
        Search a city
      </label>
      <div className="search-field">
        <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          id="city"
          type="text"
          autoComplete="off"
          placeholder="Search any city"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(false);
            setActive(-1);
          }}
          onFocus={() => items.length && setOpen(true)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          maxLength={100}
        />
        <button type="submit" className="btn-primary">
          Check score
        </button>
      </div>
      {showList && (
        <ul className="suggestions" id={listId} role="listbox">
          {items.map((it, i) => (
            <li
              key={it.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'active' : ''}
              onPointerDown={(e) => {
                e.preventDefault();
                choose(it);
              }}
            >
              <strong>{it.name}</strong>
              <span>{[it.region, it.country].filter(Boolean).join(', ')}</span>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
