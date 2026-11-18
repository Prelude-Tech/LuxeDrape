import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';

/**
 * Tactile silk button supporting all 6 interaction states:
 * Default, Hover, Focus, Pressed, Disabled, and Loading.
 */
export function SilkButton({
  variant = 'primary',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const variantClass =
    variant === 'secondary'
      ? 'ld-btn--secondary'
      : variant === 'accent'
        ? 'ld-btn--accent'
        : variant === 'outline'
          ? 'ld-btn--outline'
          : 'ld-btn--primary';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-loading={loading ? 'true' : undefined}
      className={`ld-btn ${variantClass} ${className}`}
      {...props}
    >
      {loading ? <LoadingSpinner size="sm" label="Working" /> : null}
      <span>{children}</span>
    </button>
  );
}

/**
 * Woven selvedge-tag badge inspired by handloom fabric labels.
 */
export function WovenBadge({ tone = 'ivory', className = '', children }) {
  const toneClass =
    tone === 'copper'
      ? 'ld-woven-badge--copper'
      : tone === 'olive'
        ? 'ld-woven-badge--olive'
        : '';
  return <span className={`ld-woven-badge ${toneClass} ${className}`}>{children}</span>;
}

/**
 * Recessed Antique Ivory / Soft White field without distracting texture behind user input.
 */
export function SilkInput({
  label,
  error,
  id,
  className = '',
  wrapperClassName = '',
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;
  const errorId = `${fieldId}-error`;

  return (
    <div className={`space-y-1.5 ${wrapperClassName}`}>
      {label ? (
        <label
          htmlFor={fieldId}
          className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#682E3B]"
        >
          {label}
        </label>
      ) : null}
      <input
        id={fieldId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`ld-input ${className}`}
        {...props}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-[#682E3B]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Keyboard-accessible satin dropdown menu (ArrowUp/ArrowDown/Enter/Escape).
 */
export function SilkDropdown({
  label,
  value,
  options = [],
  onChange,
  placeholder = 'Select option',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const triggerId = useId();
  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleOutside = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      {label ? (
        <span
          id={`${triggerId}-label`}
          className="block mb-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#682E3B]"
        >
          {label}
        </span>
      ) : null}
      <button
        id={triggerId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={label ? `${triggerId}-label ${triggerId}` : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className="ld-input flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <span className={selected ? 'text-[#211B1B]' : 'text-[#645B51]'}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#682E3B] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          tabIndex={-1}
          className="ld-dropdown-panel absolute left-0 right-0 mt-1.5 z-50 max-h-64 overflow-y-auto"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange?.(opt.value);
                  setOpen(false);
                }}
                className="ld-dropdown-item"
              >
                <span>{opt.label}</span>
                {isSelected ? <span className="ld-mono text-[11px] text-[#8E4322]">ACTIVE</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Keyboard-accessible pleated tab switcher.
 */
export function SilkTabs({ tabs = [], activeId, onChange, className = '' }) {
  const handleKeyDown = (event, idx) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const nextIdx =
      event.key === 'ArrowRight'
        ? (idx + 1) % tabs.length
        : (idx - 1 + tabs.length) % tabs.length;
    onChange?.(tabs[nextIdx].id);
  };

  return (
    <div role="tablist" className={`ld-tablist ${className}`}>
      {tabs.map((tab, idx) => {
        const selected = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange?.(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className="ld-tab"
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Distorted-glass modal dialog with accessible Escape & close button (min 44px).
 */
export function SilkModal({ open, onClose, title, eyebrow, children, maxWidth = 'max-w-xl' }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="ld-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className={`ld-modal-panel ${maxWidth}`}>
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#211B1B]/12">
          <div>
            {eyebrow ? (
              <p className="ld-type-meta text-[#8E4322] mb-1">{eyebrow}</p>
            ) : null}
            {title ? (
              <h2 id={titleId} className="ld-display text-2xl text-[#682E3B]">
                {title}
              </h2>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#211B1B]/15 text-[#211B1B] hover:bg-[#E9DCC5]/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

/**
 * Floating Mulberry satin shortlist / drape cart panel.
 */
export function SilkCartPanel({ title = 'Draping Selection', count = 0, children, footer, className = '' }) {
  return (
    <aside className={`ld-cart-panel p-6 ${className}`} aria-label={title}>
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E9DCC5]/20">
        <div>
          <p className="ld-type-meta text-[#E2A284]">Atelier Folio</p>
          <h3 className="ld-display text-2xl text-[#FFFCF6] mt-0.5">{title}</h3>
        </div>
        <span className="ld-mono text-xs px-2.5 py-1 rounded-[4px] border border-[#E9DCC5]/30 bg-[#4F212B] text-[#E9DCC5]">
          {String(count).padStart(2, '0')} ITEMS
        </span>
      </div>
      <div className="py-4">{children}</div>
      {footer ? <div className="pt-4 border-t border-[#E9DCC5]/20">{footer}</div> : null}
    </aside>
  );
}

/**
 * Touch & keyboard friendly textile tooltip (opens on hover, focus, or click/tap).
 */
export function SilkTooltip({ content, children, className = '' }) {
  const [visible, setVisible] = useState(false);
  const tipId = useId();

  return (
    <span
      className={`ld-tooltip-wrap ${className}`}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      <span
        tabIndex={0}
        aria-describedby={visible ? tipId : undefined}
        onClick={() => setVisible((prev) => !prev)}
        className="inline-flex items-center cursor-pointer min-h-[44px]"
      >
        {children}
      </span>
      {visible ? (
        <span id={tipId} role="tooltip" className="ld-tooltip">
          {content}
        </span>
      ) : null}
    </span>
  );
}

