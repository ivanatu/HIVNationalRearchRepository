import Link from "next/link";
import type { TaxonomyItem } from "@/lib/types";

export default function ThematicAreaCard({
  area,
  resourceCount,
}: {
  area: TaxonomyItem;
  resourceCount?: number;
}) {
  return (
    <Link
      href={`/thematic-areas/${area.slug}`}
      className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-2xl text-primary-700">
        ◈
      </div>
      <h3 className="text-base font-bold text-gray-900 transition-colors group-hover:text-primary-700">
        {area.name}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-gray-500">
        {area.description || "Browse HIV research resources classified under this thematic area."}
      </p>
      {resourceCount !== undefined && (
        <p className="mt-4 text-xs font-semibold text-primary-700">
          {resourceCount} {resourceCount === 1 ? "resource" : "resources"} →
        </p>
      )}
    </Link>
  );
}
