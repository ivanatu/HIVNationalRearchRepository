import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import Link from "next/link";
import { filterResources } from "@/lib/data/resources";
import { filterCommunities } from "@/lib/data/communities";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Search — Uganda HIV Research Repository",
        description: "Search HIV research and publications in the Uganda HIV Research Repository.",
};

interface PageProps { searchParams: Promise<Record<string, string | undefined>> }

// ── Type metadata ─────────────────────────────────────────────────────────────
const TYPE_META = {
    Resource: { label: "Publications", color: "bg-amber-100 text-amber-700 border-amber-200", icon: "📄" },
    Community: { label: "Community", color: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: "🤝" },
} as const;
type ResultType = keyof typeof TYPE_META;

interface SearchResult {
    type: ResultType;
    slug: string;
    title: string;
    summary: string;
    badge?: string;
    href: string;
}

const BROWSE_LINKS: [string, string][] = [
    ["/thematic-areas", "Thematic Areas"], ["/resources", "Publications"], ["/community", "Community"],
];

export default async function SearchPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const q = (params.q ?? "").trim();
    const typeParam = params.type ?? "";
    const activeType: ResultType | "" = (typeParam as ResultType) in TYPE_META
        ? (typeParam as ResultType) : "";

    let allResults: SearchResult[] = [];
    if (q.length >= 2) {
        const [resources, community] = await Promise.all([
            filterResources({ search: q }, true),
            filterCommunities({ search: q }, true),
        ]);

        allResults = [
            ...resources.map((r) => ({ type: "Resource" as const, slug: r.slug, title: r.title, summary: r.summary, badge: r.type, href: `/resources/${r.slug}` })),
            ...community.map((p) => ({ type: "Community" as const, slug: p.slug, title: p.name, summary: p.summary, badge: p.type, href: `/community/${p.slug}` })),
        ];
    }

    // Counts per type (from ALL results — used for tab badges)
    const counts = allResults.reduce<Record<string, number>>((acc, r) => {
        acc[r.type] = (acc[r.type] ?? 0) + 1;
        return acc;
    }, {});

    // Visible results after tab filter
    const results = activeType ? allResults.filter((r) => r.type === activeType) : allResults;

    const isEmpty = q.length < 2;
    const noResults = !isEmpty && allResults.length === 0;

    // Helper: build a URL preserving q, setting or clearing type
    const tabHref = (type: ResultType | "") =>
        `/search?q=${encodeURIComponent(q)}${type ? `&type=${type}` : ""}`;

    return (
        <>
            <Header />
            <main>
                {/* ── Header band with search bar ── */}
                <section className="bg-primary-800 text-white py-10">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6">
                        <div className="text-primary-300 text-sm font-semibold mb-2 uppercase tracking-wider">Search</div>
                        <h1 className="text-3xl font-extrabold mb-5">Search the Uganda HIV Research Repository</h1>
                        <form method="GET" className="flex gap-2">
                            <input
                                name="q" type="search" autoFocus defaultValue={q}
                                placeholder="Search research, publications, and community…"
                                className="flex-1 px-4 py-3 rounded-xl text-gray-900 text-sm font-medium placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/50"
                            />
                            <button type="submit" className="px-6 py-3 bg-white text-primary-800 font-bold rounded-xl hover:bg-primary-50 transition-colors text-sm whitespace-nowrap">
                                Search
                            </button>
                        </form>
                    </div>
                </section>

                {/* ── Tab bar — only shown when there are results ── */}
                {allResults.length > 0 && (
                    <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                        <div className="max-w-4xl mx-auto px-4 sm:px-6">
                            <nav className="flex gap-0 overflow-x-auto scrollbar-none" aria-label="Filter results by type">
                                {/* "All" tab */}
                                <Link
                                    href={tabHref("")}
                                    className={`flex items-center gap-1.5 px-4 py-3.5 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${!activeType
                                            ? "border-primary-600 text-primary-700"
                                            : "border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300"
                                        }`}
                                >
                                    All
                                    <span className={`ml-0.5 text-xs px-1.5 py-0.5 rounded-full font-bold ${!activeType ? "bg-primary-100 text-primary-700" : "bg-gray-100 text-gray-500"}`}>
                                        {allResults.length}
                                    </span>
                                </Link>

                                {/* Per-type tabs — only types with results */}
                                {(Object.keys(TYPE_META) as ResultType[]).filter((t) => counts[t]).map((type) => {
                                    const m = TYPE_META[type];
                                    const isActive = activeType === type;
                                    return (
                                        <Link
                                            key={type}
                                            href={tabHref(type)}
                                            className={`flex items-center gap-1.5 px-4 py-3.5 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${isActive
                                                    ? "border-primary-600 text-primary-700"
                                                    : "border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300"
                                                }`}
                                        >
                                            <span>{m.icon}</span>
                                            {m.label}
                                            <span className={`ml-0.5 text-xs px-1.5 py-0.5 rounded-full font-bold ${isActive ? "bg-primary-100 text-primary-700" : "bg-gray-100 text-gray-500"}`}>
                                                {counts[type]}
                                            </span>
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    </div>
                )}

                <section className="bg-gray-50 min-h-[60vh] py-8">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6">

                        {/* Prompt state */}
                        {isEmpty && (
                            <div className="text-center py-20">
                                <div className="text-5xl mb-4">�</div>
                                <p className="text-gray-500 text-base">Type at least 2 characters to search across all content.</p>
                                <div className="mt-6 flex flex-wrap justify-center gap-3">
                                    {(Object.entries(TYPE_META) as [ResultType, (typeof TYPE_META)[ResultType]][]).map(([type, m]) => (
                                        <span key={type} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${m.color}`}>
                                            {m.icon} {m.label}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* No results */}
                        {noResults && (
                            <div className="text-center py-20">
                                <div className="text-5xl mb-4">😶</div>
                                <p className="text-gray-700 font-semibold text-lg">No results for &ldquo;{q}&rdquo;</p>
                                <p className="text-gray-400 text-sm mt-1">Try a broader search term or browse by section below.</p>
                                <div className="mt-6 flex flex-wrap justify-center gap-3">
                                    {BROWSE_LINKS.map(([href, label]) => (
                                        <Link key={href} href={href} className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:border-primary-300 hover:text-primary-700 transition-colors">
                                            {label} →
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Results */}
                        {allResults.length > 0 && (
                            <>
                                {/* Result count line */}
                                <div className="flex items-center gap-2 mb-5 text-sm">
                                    <span className="font-bold text-gray-700">
                                        {results.length}{activeType ? ` ${TYPE_META[activeType].label.toLowerCase()}` : ""} result{results.length !== 1 ? "s" : ""}
                                    </span>
                                    <span className="text-gray-400">for &ldquo;{q}&rdquo;</span>
                                </div>

                                {/* Cards — when "All" tab: grouped by type; when specific tab: flat list */}
                                {activeType ? (
                                    // ── Single-type flat list ──
                                    <div className="space-y-2">
                                        {results.map((r) => {
                                            const m = TYPE_META[r.type];
                                            return <ResultCard key={r.href} result={r} m={m} />;
                                        })}
                                    </div>
                                ) : (
                                    // ── Grouped by type ──
                                    <div className="space-y-8">
                                        {(Object.keys(TYPE_META) as ResultType[]).map((type) => {
                                            const group = results.filter((r) => r.type === type);
                                            if (!group.length) return null;
                                            const m = TYPE_META[type];
                                            return (
                                                <div key={type}>
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <span className="text-lg">{m.icon}</span>
                                                        <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide">{m.label}</h2>
                                                        <span className="text-xs text-gray-400">({group.length})</span>
                                                        {group.length > 1 && (
                                                            <Link href={tabHref(type)} className="ml-auto text-xs font-semibold text-primary-600 hover:underline">
                                                                See all {group.length} →
                                                            </Link>
                                                        )}
                                                    </div>
                                                    <div className="space-y-2">
                                                        {group.map((r) => <ResultCard key={r.href} result={r} m={m} />)}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}

// ── Shared result card component ──────────────────────────────────────────────
function ResultCard({
    result: r,
    m,
}: {
    result: SearchResult;
    m: (typeof TYPE_META)[ResultType];
}) {
    return (
        <Link
            href={r.href}
            className="flex items-start gap-3 bg-white rounded-xl border border-gray-100 px-4 py-3.5 hover:border-primary-200 hover:shadow-sm transition-all group"
        >
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <span className="font-semibold text-gray-800 text-sm group-hover:text-primary-700 transition-colors">
                        {r.title}
                    </span>
                    {r.badge && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${m.color} shrink-0`}>
                            {r.badge}
                        </span>
                    )}
                </div>
                <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{r.summary}</p>
            </div>
            <span className="text-primary-400 text-sm font-bold shrink-0 mt-0.5 group-hover:translate-x-0.5 transition-transform">→</span>
        </Link>
    );
}
