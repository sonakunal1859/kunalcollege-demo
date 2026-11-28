export default function Alert({ status }) {
  if (!status) return null;
  return <div className={`alert ${status.type}`}>{status.text}</div>;
}
