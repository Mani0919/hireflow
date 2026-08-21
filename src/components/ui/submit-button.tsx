import type { ButtonHTMLAttributes } from "react";

type SubmitButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  loadingLabel?: string;
};

export default function SubmitButton({
  children,
  loading = false,
  loadingLabel = "Please wait…",
  disabled,
  ...props
}: SubmitButtonProps) {
  return (
    <button className="auth-submit" disabled={disabled || loading} type="submit" {...props}>
      {loading && <span className="button-spinner" />}
      {loading ? loadingLabel : children}
    </button>
  );
}
