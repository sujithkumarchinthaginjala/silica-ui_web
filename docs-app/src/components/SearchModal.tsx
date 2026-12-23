import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { SEARCH_INDEX } from '../data/navigation';
import { PlusIcon, SearchIcon } from './Icons';

function searchEntries(query: string) {
  const term = query.trim().toLowerCase();
  if (!term) return SEARCH_INDEX.slice(0, 5);

  const words = term.split(/\s+/);
  return SEARCH_INDEX.flatMap(item => {
    const title = item.title.toLowerCase();
    const tag = (item.tag ?? '').toLowerCase();
    const name = title + ' ' + tag;
    const haystack = [name, item.group, item.keywords].join(' ').toLowerCase();
    if (!words.every(word => haystack.includes(word))) return [];

    // Prefer component names and page titles over incidental keyword matches.
    const score = title === term || tag === '<sil-' + term + '>' ? 0
      : title.startsWith(term) || tag.startsWith('<sil-' + term) ? 1
      : words.every(word => name.includes(word)) ? 2
      : 3;
    return [{ item, score }];
  }).sort((a, b) => a.score - b.score).map(({ item }) => item);
}

export default function SearchModal({ closing, onClose, onExited }: {
  closing: boolean;
  onClose: (to?: string) => void;
  onExited: () => void;
}) {
  const listId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const matches = useMemo(() => searchEntries(query), [query]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    input.current?.focus({ preventScroll: true });
    return () => {
      if (element.open) element.close();
    };
  }, []);

  useEffect(() => {
    if (!closing) return;
    const element = dialog.current;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (element?.open) element.close();
      onExited();
    };
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    const onAnimationEnd = (event: AnimationEvent) => {
      if (event.target === element && event.animationName === 'docs-search-exit') finish();
    };
    element.addEventListener('animationend', onAnimationEnd);
    const timeout = window.setTimeout(finish, 230);
    return () => {
      element.removeEventListener('animationend', onAnimationEnd);
      window.clearTimeout(timeout);
    };
  }, [closing, onExited]);

  function updateQuery(value: string) {
    setQuery(value);
    setActiveIndex(0);
    if (results.current) results.current.scrollTop = 0;
  }

  function moveSelection(direction: number) {
    const next = (activeIndex + direction + matches.length) % matches.length;
    setActiveIndex(next);
    const list = results.current;
    const option = document.getElementById(listId + '-' + next);
    if (!list || !option) return;

    // Scroll the results panel alone, preserving the page position.
    const bounds = list.getBoundingClientRect();
    const row = option.getBoundingClientRect();
    if (row.top < bounds.top) list.scrollTop -= bounds.top - row.top;
    else if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom;
  }

  function selectEntry(to: string) {
    if (!closing) onClose(to);
  }

  return (
    <dialog ref={dialog} className="docs-search-dialog" aria-label="Search Silica UI documentation"
      data-lenis-prevent data-closing={closing || undefined}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}>
      <div className="docs-search-toolbar">
        <SearchIcon />
        <label className="sr-only" htmlFor={listId + '-input'}>Search Silica UI</label>
        <input ref={input} id={listId + '-input'} className="docs-search-input" type="text"
          placeholder="Search documentation..." value={query}
          role="combobox" aria-autocomplete="list" aria-expanded={matches.length > 0}
          aria-controls={listId} aria-activedescendant={matches.length ? listId + '-' + activeIndex : undefined}
          autoComplete="off" spellCheck={false}
          onChange={event => updateQuery(event.target.value)}
          onKeyDown={event => {
            if (closing || !matches.length) return;
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              moveSelection(event.key === 'ArrowDown' ? 1 : -1);
            } else if (event.key === 'Enter') {
              event.preventDefault();
              const target = matches[activeIndex];
              if (target) selectEntry(target.to);
            }
          }} />
        {query && <button type="button" className="docs-search-clear" aria-label="Clear search"
          onClick={() => { updateQuery(''); input.current?.focus({ preventScroll: true }); }}>
          Clear
        </button>}
        <button type="button" className="docs-search-close" aria-label="Close search" title="Close search (Esc)"
          onClick={() => onClose()}><PlusIcon /></button>
      </div>

      <div ref={results} id={listId} className="search-results" role="listbox" aria-label="Search results"
        data-lenis-prevent>
        {matches.map((item, index) => (
          <button type="button" key={item.to} id={listId + '-' + index} role="option"
            tabIndex={-1} aria-selected={index === activeIndex}
            className={'search-result-btn' + (index === activeIndex ? ' is-highlighted' : '')}
            onPointerMove={event => { if (event.pointerType === 'mouse') setActiveIndex(index); }}
            onPointerDown={event => { if (event.pointerType === 'mouse') event.preventDefault(); }}
            onClick={() => selectEntry(item.to)}>
            <span className="search-result-name">
              <strong>{item.title}</strong>
              {item.tag && <code className="docs-search-tag">{item.tag}</code>}
            </span>
            <span className="search-result-cat">{item.group}</span>
          </button>
        ))}
      </div>
      {matches.length === 0 && <p className="docs-search-empty">No matching documentation.</p>}
      <div className="docs-search-footer">
        <span role="status">{query.trim() ? matches.length + (matches.length === 1 ? ' result' : ' results') : 'Quick links'}</span>
        <span className="docs-search-keys" aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> Navigate <kbd>↵</kbd> Open</span>
      </div>
    </dialog>
  );
}
