import { useState, useEffect, useRef } from 'preact/hooks';
import { useTheme } from '../contexts/ThemeContext';
import type { Theme } from '../contexts/ThemeContext';

const THEMES: { value: Theme; label: string }[] = [
  { value: 'broadsheet', label: 'Broadsheet' },
  { value: 'nightprint', label: 'Nightprint' },
  { value: 'sepia',      label: 'Sepia'      },
  { value: 'telegraph',  label: 'Telegraph'  },
  { value: 'herald',     label: 'Herald'     },
  { value: 'noir',       label: 'Noir'       },
];

export function ThemeDropdown() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close on Escape (returning focus to the trigger) or a click outside the menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); triggerRef.current?.focus(); }
    };
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  return (
    <div className="theme-dropdown" ref={rootRef}>
      <button
        ref={triggerRef}
        className="theme-trigger"
        onClick={() => setOpen(!open)}
        aria-haspopup="true"
        aria-expanded={open}
        title="Change theme"
      >
        {THEMES.find(t => t.value === theme)?.label ?? 'Theme'}
      </button>

      {open && (
        <div className="theme-menu">
          {THEMES.map(({ value, label }) => (
            <button
              key={value}
              className={`theme-option ${theme === value ? 'active' : ''}`}
              aria-pressed={theme === value}
              onClick={() => { setTheme(value); setOpen(false); triggerRef.current?.focus(); }}
            >
              <span className="theme-option-check">{theme === value ? '✓' : ''}</span>
              <span className="theme-option-text">{label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
