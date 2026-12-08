import { useEffect } from "react";

export default function Modal({ open, title, children, onClose }) {
  useEffect(() => {
    if (!open) return undefined;

    function onKey(event) {
      if (event.key === "Escape") onClose?.();
    }

    document.addEventListener("keydown", onKey);
    document.body.classList.add("lock");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("lock");
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="sh-backdrop" onClick={onClose} role="presentation">
      <div
        className="sh-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sh-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sh-modal-head">
          <h2 id="sh-modal-title">{title}</h2>
          <button type="button" className="sh-icon-btn" onClick={onClose} aria-label="إغلاق">
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div className="sh-modal-body">{children}</div>
      </div>
    </div>
  );
}
