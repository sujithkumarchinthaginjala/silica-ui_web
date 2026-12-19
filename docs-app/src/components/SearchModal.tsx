import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { SilDialog as SilDialogElement } from 'silica-ui';
import { SilInput, SilDialog } from './silicaBindings';
import { SEARCH_INDEX } from '../data/navigation';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const modalRef = useRef<SilDialogElement>(null);
  const inputRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_INDEX.slice(0, 12);
    return SEARCH_INDEX.filter((item) => {
      const haystack = `${item.title} ${item.group} ${item.tag ?? ''} ${item.keywords}`.toLowerCase();
      return haystack.includes(q);
    }).slice(0, 14);
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        const innerInput = inputRef.current?.shadowRoot?.querySelector('input');
        innerInput?.focus();
      }, 60);
    } else {
      setQuery('');
    }
  }, [open]);

  const selectEntry = (to: string) => {
    onClose();
    navigate(to);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!matches.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % matches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + matches.length) % matches.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = matches[activeIndex];
      if (target) selectEntry(target.to);
    }
  };

  return (
    <SilDialog
      ref={modalRef}
      open={open}
      size="md"
      placement="center"
      onSilDialogClose={() => onClose()}
      aria-label="Search Silica UI documentation"
    >
      <div onKeyDown={handleKeyDown}>
        <SilInput
          ref={inputRef as never}
          type="search"
          size="md"
          label="Search Silica UI"
          placeholder="Search components, props, tokens, or examples…"
          value={query}
          clearable
          onInput={(e) => setQuery(e.detail.value)}
        />

        <div className="search-results" role="listbox" aria-label="Search results">
          {matches.length === 0 ? (
            <div className="telemetry-empty" style={{ marginTop: 8 }}>
              No matching documentation pages for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            matches.map((item, idx) => (
              <button
                key={item.to}
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                className={`search-result-btn ${idx === activeIndex ? 'is-highlighted' : ''}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => selectEntry(item.to)}
              >
                <span>
                  <strong>{item.title}</strong>
                  {item.tag && (
                    <code style={{ marginInlineStart: 8, fontSize: 11, color: 'var(--accent)' }}>
                      {item.tag}
                    </code>
                  )}
                </span>
                <span className="search-result-cat">{item.group}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </SilDialog>
  );
}
