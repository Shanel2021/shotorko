import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'

type Variant = 'primary' | 'secondary' | 'urgent'

const BASE =
  'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-control px-4 py-3 text-base font-semibold transition-colors disabled:opacity-60'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-on-brand hover:bg-text',
  secondary: 'border border-border bg-surface-raised text-text hover:border-text',
  urgent: 'bg-status-urgent text-on-brand hover:bg-text',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  children: ReactNode
}

export function Button({ variant = 'primary', className = '', type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props} />
}

type ButtonLinkProps = LinkProps & {
  variant?: Variant
}

export function ButtonLink({ variant = 'primary', className = '', ...props }: ButtonLinkProps) {
  return <Link className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props} />
}
