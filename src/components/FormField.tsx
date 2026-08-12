import type { ReactNode } from 'react'

export function FormField({ label, required, hint, children, span = 1 }: { label: string; required?: boolean; hint?: string; children: ReactNode; span?: 1 | 2 }) {
  return (
    <div className={span === 2 ? 'col-span-2' : 'col-span-1'}>
      <label className="mb-1 block text-[12px] font-medium text-slate-600">
        {label} {required && <span className="text-accent-600">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-slate-400">{hint}</p>}
    </div>
  )
}

const inputCls = 'w-full rounded border border-slate-300 px-2.5 py-1.5 text-[13px] outline-none focus:border-brand-500 disabled:bg-slate-50 disabled:text-slate-400'

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${props.className ?? ''}`} />
}
export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${inputCls} ${props.className ?? ''}`} />
}
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${inputCls} bg-white ${props.className ?? ''}`} />
}
