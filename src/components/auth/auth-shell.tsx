import Link from "next/link";
import type { ReactNode } from "react";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

export default function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Link className="auth-brand" href="/">
          <span>J</span> Jobspace
        </Link>
        <div className="auth-aside-copy">
          <p>Build your next chapter</p>
          <h2>A calmer way to find work that fits.</h2>
          <div className="auth-proof">
            <span>✓ Verified opportunities</span>
            <span>✓ Simple application tracking</span>
            <span>✓ Interviews in one place</span>
          </div>
        </div>
        <p className="auth-aside-note">Made for ambitious people and thoughtful teams.</p>
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <p className="auth-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="auth-description">{description}</p>
          {children}
          <div className="auth-footer">{footer}</div>
        </div>
      </section>
    </main>
  );
}
