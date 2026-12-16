import { useState, type InputHTMLAttributes, type ReactNode, type ButtonHTMLAttributes } from 'react'
import { ArrowLeft, Eye, EyeSlash, Warning } from '@phosphor-icons/react'
import { LandingContent } from './Landing'
import brandMark from '../assets/brand-mark.png'
import './auth.css'

/** Full screen: blurred landing page behind, card centered on top. */
export function AuthScreen({
  children,
  overlay = 'soft',
}: {
  children: ReactNode
  /** soft = sign-in step (white 80%, 4px blur). strong = later steps (white 50%, 18.6px blur) */
  overlay?: 'soft' | 'strong'
}) {
  return (
    <div className="auth-screen">
      <div className="auth-bg">
        <LandingContent inert />
      </div>
      <div className={`auth-overlay auth-overlay--${overlay}`} />
      <main className="auth-center">{children}</main>
    </div>
  )
}

export function AuthCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`auth-card ${className}`}>{children}</div>
}

export function BrandMark() {
  return <img className="brand-mark" src={brandMark} alt="" width={72} height={72} />
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="auth-back" onClick={onClick} aria-label="Go back">
      <ArrowLeft size={16} color="#5f5f69" />
    </button>
  )
}

export function StepHeading({ title, sub }: { title: string; sub: ReactNode }) {
  return (
    <div className="step-heading">
      <h1>{title}</h1>
      <p>{sub}</p>
    </div>
  )
}

export function EmailChip({ value, onEdit }: { value: string; onEdit: () => void }) {
  return (
    <div className="email-chip">
      <span className="email-chip__value">{value}</span>
      <button type="button" className="email-chip__edit" onClick={onEdit}>
        Edit
      </button>
    </div>
  )
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean; trailing?: ReactNode }

export function TextField({ invalid, trailing, className = '', ...rest }: FieldProps) {
  return (
    <div className={`tf ${invalid ? 'tf--invalid' : ''} ${className}`}>
      <input {...rest} aria-invalid={invalid || undefined} />
      {trailing}
    </div>
  )
}

export function PasswordField(props: Omit<FieldProps, 'type' | 'trailing'>) {
  const [show, setShow] = useState(false)
  return (
    <TextField
      {...props}
      type={show ? 'text' : 'password'}
      className="tf--password"
      trailing={
        <button
          type="button"
          className="tf__eye"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeSlash size={20} color="#353241" /> : <Eye size={20} color="#353241" />}
        </button>
      }
    />
  )
}

export function FieldError({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <p className="field-error" id={id} role="alert">
      <Warning size={14} color="#353241" />
      <span>{children}</span>
    </p>
  )
}

export function PrimaryButton({ className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={`btn-primary ${className}`} {...rest} />
}
