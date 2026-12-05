import { forwardRef, type InputHTMLAttributes } from 'react'

type ChoiceRowProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  type: 'checkbox' | 'radio'
  label: string
  hint?: string
}

export const ChoiceRow = forwardRef<HTMLInputElement, ChoiceRowProps>(function ChoiceRow(
  { label, hint, id, ...inputProps },
  ref,
) {
  return (
    <label
      htmlFor={id}
      className="flex min-h-12 cursor-pointer items-start gap-3 border-b border-border py-3 last:border-b-0"
    >
      <input ref={ref} id={id} className="mt-1 size-5 shrink-0 accent-brand" {...inputProps} />
      <span className="flex flex-col">
        <span>{label}</span>
        {hint ? <span className="text-sm text-text-muted">{hint}</span> : null}
      </span>
    </label>
  )
})
