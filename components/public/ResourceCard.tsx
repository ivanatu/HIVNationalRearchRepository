import Link from "next/link";
import { Resource } from "@/lib/types";

const typeConfig: Record<string, { color: string; icon: string }> = {
  "Report": { color: "bg-blue-50 text-blue-700 border-blue-100", icon: "📊" },
  "Policy Brief": { color: "bg-purple-50 text-purple-700 border-purple-100", icon: "📋" },
  "Case Study": { color: "bg-amber-50 text-amber-700 border-amber-100", icon: "🔍" },
  "Practical Guide": { color: "bg-green-50 text-green-700 border-green-100", icon: "📗" },
  "Dataset": { color: "bg-gray-50 text-gray-700 border-gray-200", icon: "🗃️" },
  "Video": { color: "bg-red-50 text-red-700 border-red-100", icon: "🎬" },
  "Training Material": { color: "bg-orange-50 text-orange-700 border-orange-100", icon: "🎓" },
  "Research Paper": { color: "bg-indigo-50 text-indigo-700 border-indigo-100", icon: "🔬" },
  "Presentation": { color: "bg-teal-50 text-teal-700 border-teal-100", icon: "📊" },
};

export default function ResourceCard({ resource }: { resource: Resource }) {
  const cfg = typeConfig[resource.type] ?? { color: "bg-gray-50 text-gray-700 border-gray-200", icon: "📄" };
  const hasFiles = Boolean(resource.file || resource.files?.length || resource.fileUrl);
  const hasLink = hasFiles || Boolean(resource.externalUrl);

  return (
    <Link
      href={`/resources/${resource.slug}`}
      className="group flex flex-col rounded-2xl overflow-hidden border border-gray-100 bg-white shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200"
    >
      {/* Type header strip */}
      <div className="flex items-center gap-2.5 px-4 py-3 border-b border-gray-50 bg-gray-50/60">
        <span className="text-xl">{cfg.icon}</span>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cfg.color}`}>
          {resource.type}
        </span>
        {resource.publicationDate && (
          <span className="ml-auto text-xs text-gray-400 tabular-nums">
            {resource.publicationDate.slice(0, 7)}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 p-4">
        <h3 className="font-bold text-gray-900 text-sm leading-snug mb-2 group-hover:text-primary-700 transition-colors line-clamp-2">
          {resource.title}
        </h3>
        <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
          {resource.summary}
        </p>
      </div>

      {/* CTA */}
      {hasLink && (
        <div className="flex items-center gap-1.5 px-4 pb-4 text-xs font-semibold text-primary-700 group-hover:text-primary-800 transition-colors">
          <span>{hasFiles ? "⬇" : "↗"}</span>
          <span>{hasFiles ? "Download File" : "View Resource"}</span>
        </div>
      )}
    </Link>
  );
}
