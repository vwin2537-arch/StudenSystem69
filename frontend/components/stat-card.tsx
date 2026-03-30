interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
}

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <div className="rounded-3xl bg-gradient-to-br from-forest-700 to-forest-900 p-5 text-white shadow-soft">
      <p className="text-sm text-white/75">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
      {hint ? <p className="mt-2 text-xs text-white/70">{hint}</p> : null}
    </div>
  );
}
