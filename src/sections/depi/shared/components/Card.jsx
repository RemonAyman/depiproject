
export default function Card({ children, className = "", ...rest }) {
  return (
    <article className={`sh-card ${className}`.trim()} {...rest}>
      {children}
    </article>
  );
}
