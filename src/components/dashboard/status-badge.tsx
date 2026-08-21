export default function StatusBadge({ status }: { status: string }) {
  return <span className={`dashboard-status status-${status.toLowerCase()}`}>{status.replaceAll("_", " ")}</span>;
}
