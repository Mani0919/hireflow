import type { InputHTMLAttributes } from "react";

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
};

export default function FormField({ label, hint, id, ...inputProps }: FormFieldProps) {
  const inputId = id ?? inputProps.name;

  return (
    <label className="auth-field" htmlFor={inputId}>
      <span>{label}</span>
      <input id={inputId} {...inputProps} />
      {hint && <small>{hint}</small>}
    </label>
  );
}
