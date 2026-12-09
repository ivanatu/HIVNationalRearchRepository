interface BadgeProps {
  label: string;
  color?: "green" | "blue" | "yellow" | "gray" | "red" | "purple" | "amber";
  size?: "sm" | "md";
}

const colorMap: Record<string, string> = {
  green: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  blue: "bg-blue-50 text-blue-700 border border-blue-200",
  yellow: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  gray: "bg-gray-100 text-gray-600 border border-gray-200",
  red: "bg-red-50 text-red-700 border border-red-200",
  purple: "bg-purple-50 text-purple-700 border border-purple-200",
  amber: "bg-amber-50 text-amber-700 border border-amber-200",
};

export default function Badge({
  label,
  color = "gray",
  size = "sm",
}: BadgeProps) {
  const sizeClasses =
    size === "sm"
      ? "px-2 py-0.5 text-xs font-semibold"
      : "px-3 py-1 text-sm font-medium";
  return (
    <span className={`inline-flex items-center rounded-full ${sizeClasses} ${colorMap[color]}`}>
      {label}
    </span>
  );
}
