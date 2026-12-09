interface StatCardProps {
  label: string;
  value: number | string;
  icon: string;
  color?: string;
  href?: string;
}

import Link from "next/link";

export default function StatCard({
  label,
  value,
  icon,
  color = "primary",
  href,
}: StatCardProps) {
  const colorMap: Record<string, { bg: string; text: string; border: string }> = {
    primary: { bg: "bg-primary-50", text: "text-primary-700", border: "border-primary-100" },
    secondary: { bg: "bg-secondary-50", text: "text-secondary-700", border: "border-secondary-100" },
    accent: { bg: "bg-accent-50", text: "text-accent-700", border: "border-accent-100" },
    purple: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-100" },
    emerald: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-100" },
  };
  const c = colorMap[color] ?? colorMap.primary;

  const inner = (
    <div className={`bg-white rounded-xl border ${c.border} p-5 shadow-card hover:shadow-card-hover transition-shadow`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 ${c.bg}`}>
        {icon}
      </div>
      <div className="text-3xl font-extrabold text-gray-900 mb-0.5 tabular-nums">{value}</div>
      <div className={`text-sm font-semibold ${c.text}`}>{label}</div>
    </div>
  );

  return href ? <Link href={href}>{inner}</Link> : inner;
}
