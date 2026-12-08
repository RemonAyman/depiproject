
export default function Toast({ open, message }) {
  return (
    <div className={`sh-toast ${open ? "is-open" : ""}`} role="status" aria-live="polite">
      {message}
    </div>
  );
}
