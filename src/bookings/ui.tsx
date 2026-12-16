import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CaretDown, Check } from '@phosphor-icons/react'

export function Modal({
  children,
  onClose,
  labelledBy,
  className = '',
  dark = true,
}: {
  children: ReactNode
  onClose: () => void
  labelledBy: string
  className?: string
  dark?: boolean
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div className={`scrim ${dark ? '' : 'scrim--light'}`} onClick={onClose} />
      <div className={`modal ${className}`}>{children}</div>
    </div>
  )
}

/** Small popover select used for booking rules and timezone. */
export function Select({
  value,
  options,
  onChange,
  className = '',
  label,
  icon,
}: {
  value: string
  options: string[]
  onChange: (v: string) => void
  className?: string
  label: string
  icon?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    window.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      window.removeEventListener('keydown', esc)
    }
  }, [open])
  return (
    <div className={`sel ${className}`} ref={ref}>
      <button
        type="button"
        className="sel-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${value}`}
        onClick={() => setOpen((o) => !o)}
      >
        {icon}
        <span>{value}</span>
        <CaretDown size={11} color="#353241" />
      </button>
      {open && (
        <ul className="sel-list" role="listbox" aria-label={label}>
          {options.map((o) => (
            <li key={o}>
              <button
                type="button"
                role="option"
                aria-selected={o === value}
                className={o === value ? 'is-on' : ''}
                onClick={() => {
                  onChange(o)
                  setOpen(false)
                }}
              >
                <span>{o}</span>
                {o === value && <Check size={12} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
