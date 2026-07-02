// Small HUD pill (token balance, cost-per-round, etc.). Callers position it.
export default function HudPill({ icon = null, children, className = "" }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full border border-white/10 bg-black/45 px-4 py-1.5 text-sm backdrop-blur ${className}`}
    >
      {icon}
      {children}
    </div>
  );
}
