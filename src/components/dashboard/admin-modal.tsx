"use client";

import { useEffect, type ReactNode } from "react";

type AdminModalProps = {
  title: string;
  description: string;
  children: ReactNode;
  onClose: () => void;
};

export default function AdminModal({ title, description, children, onClose }: AdminModalProps) {
  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="admin-modal-backdrop" onMouseDown={onClose} role="presentation">
      <section aria-labelledby="admin-modal-title" aria-modal="true" className="admin-modal" onMouseDown={(event) => event.stopPropagation()} role="dialog">
        <header>
          <div><p>Quick action</p><h2 id="admin-modal-title">{title}</h2><span>{description}</span></div>
          <button aria-label="Close dialog" className="admin-icon-button" onClick={onClose} type="button">×</button>
        </header>
        {children}
      </section>
    </div>
  );
}
