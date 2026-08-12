import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'success'
  size?: 'sm' | 'md'
  icon?: ReactNode
}

const VARIANTS: Record<string, string> = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800 border border-brand-700',
  secondary: 'bg-white text-brand-800 border border-slate-300 hover:bg-slate-50',
  danger: 'bg-white text-accent-700 border border-accent-500/40 hover:bg-accent-500/5',
  success: 'bg-emerald-600 text-white border border-emerald-600 hover:bg-emerald-700',
  ghost: 'bg-transparent text-slate-600 border border-transparent hover:bg-slate-100',
}

const SIZES: Record<string, string> = {
  sm: 'text-[12px] px-2.5 py-1.5 gap-1.5',
  md: 'text-[13px] px-3.5 py-2 gap-2',
}

export default function Button({ variant = 'secondary', size = 'md', icon, children, className = '', ...rest }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
