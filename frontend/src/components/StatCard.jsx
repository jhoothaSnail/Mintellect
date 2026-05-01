export default function StatCard({ title, value, subtitle, icon: Icon, tone = 'marine' }) {
  const tones = {
    marine: 'bg-blue-50 text-marine',
    mint: 'bg-emerald-50 text-mint',
    coral: 'bg-orange-50 text-coral',
  };

  return (
    <section className="panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`rounded-md p-3 ${tones[tone] || tones.marine}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </section>
  );
}
