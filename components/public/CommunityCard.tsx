import Link from "next/link";
import { Community } from "@/lib/types";

const typeEmoji: Record<string, string> = {
  "Government Institution": "🏛️",
  "International NGO": "🌍",
  "Local NGO": "🤝",
  "Development Bank / Donor": "💰",
  "Private Sector / Technology Provider": "🏭",
  "Research / Academic Institution": "🎓",
  "Farmer Organisation": "🌾",
  "UN Agency": "🇺🇳",
};

function getInitials(name: string) {
  return name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

const initBgs = [
  "bg-primary-700", "bg-accent-700", "bg-secondary-600",
  "bg-emerald-700", "bg-violet-700", "bg-sky-700",
];

function getBg(name: string) {
  const idx = name.charCodeAt(0) % initBgs.length;
  return initBgs[idx];
}

export default function CommunityCard({ community }: { community: Community }) {
  const emoji = typeEmoji[community.type] ?? "🏢";
  const initials = getInitials(community.name);
  const bg = getBg(community.name);

  return (
    <Link
      href={`/community/${community.slug}`}
      className="group flex flex-col rounded-2xl overflow-hidden border border-gray-100 bg-white shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200"
    >
      {/* Top strip with logo */}
      <div className="flex items-center gap-4 px-5 pt-5 pb-4 border-b border-gray-50">
        <div className={`w-12 h-12 rounded-xl shrink-0 overflow-hidden flex items-center justify-center ${community.logo ? "bg-white border border-gray-100 p-1" : `${bg}`}`}>
          {community.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={community.logo}
              alt={`${community.name} logo`}
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="text-white font-bold text-sm">{initials}</span>
          )}
        </div>
        <div className="min-w-0">
          <h3 className="font-bold text-gray-900 text-sm leading-snug group-hover:text-primary-700 transition-colors line-clamp-2">
            {community.name}
          </h3>
          <span className="inline-flex items-center gap-1 text-xs text-accent-700 bg-accent-50 border border-accent-100 px-2 py-0.5 rounded-full mt-1">
            <span>{emoji}</span>
            {community.type}
          </span>
        </div>
      </div>

      {/* Summary */}
      <div className="px-5 py-4 flex-1">
        <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
          {community.summary}
        </p>
      </div>

      {/* Regions */}
      {community.regions && community.regions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-5 pb-4 pt-0">
          {community.regions.slice(0, 3).map((r) => (
            <span key={r} className="text-xs bg-gray-50 text-gray-500 px-2 py-0.5 rounded-full border border-gray-100">
              📍 {r}
            </span>
          ))}
          {community.regions.length > 3 && (
            <span className="text-xs text-gray-400">+{community.regions.length - 3}</span>
          )}
        </div>
      )}
    </Link>
  );
}
