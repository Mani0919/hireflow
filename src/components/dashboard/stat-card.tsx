export default function StatCard({ label, value, detail }: { label: string; value: number; detail: string }) {
  return <article className="stat-card"><p>{label}</p><strong>{value}</strong><span>{detail}</span></article>;
}
