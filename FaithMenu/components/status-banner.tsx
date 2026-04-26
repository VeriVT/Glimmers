interface StatusBannerProps {
  label: string;
  value: string;
  tone?: "default" | "good" | "warn";
}

const toneStyles = {
  default: "border-white/10 bg-white/5 text-slate-200",
  good: "border-faith/25 bg-faith/10 text-faith",
  warn: "border-gold/25 bg-gold/10 text-gold"
};

export function StatusBanner({
  label,
  value,
  tone = "default"
}: StatusBannerProps) {
  return (
    <div
      className={`glass-panel flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ${toneStyles[tone]}`}
    >
      <span className="text-xs uppercase tracking-[0.25em] text-slate-400">
        {label}
      </span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}
