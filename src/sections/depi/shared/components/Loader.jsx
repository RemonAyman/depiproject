
export default function Loader({ label = "جاري التحميل..." }) {
  return (
    <div className="sh-loader" role="status">
      <span className="sh-spinner" aria-hidden="true"></span>
      <span>{label}</span>
    </div>
  );
}
