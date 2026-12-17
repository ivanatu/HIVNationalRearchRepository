import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import Link from "next/link";
import ResourceCard from "@/components/public/ResourceCard";
import EmptyState from "@/components/shared/EmptyState";
import { filterResources } from "@/lib/data/resources";
import { getTaxonomy } from "@/lib/data/taxonomy";
import { getPublishedCommunities } from "@/lib/data/communities";
import { UGANDA_REGIONS } from "@/lib/geography/nominatim";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Resources Library",
  description: "Reports, policy briefs, case studies, and practical guides on HIV research in Uganda.",
};

interface PageProps { searchParams: Promise<Record<string, string | undefined>> }

export default async function ResourcesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const [resources, taxonomy, communitys] = await Promise.all([
    filterResources({
      search: params.search,
      author: params.author,
      type: params.type,
      thematicArea: params.thematicArea,
      communityId: params.communityId,
      region: params.region,
      status: params.status,
    }, true),
    getTaxonomy(),
    getPublishedCommunities(),
  ]);
  const hasFilters = Object.values(params).some(Boolean);

  return (
    <>
      <Header />
      <main>
        <section className="bg-primary-800 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-primary-300 text-sm font-semibold mb-1 uppercase tracking-wider">Platform</div>
            <h1 className="text-3xl font-extrabold mb-2">Research Publications and Sources</h1>
            <p className="text-green-200 max-w-xl">Reports, journals, books, theses, government documents, conference proceedings, datasets and other HIV and AIDS research sources.</p>
          </div>
        </section>

        <section className="py-8 bg-gray-50 min-h-screen">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-8 lg:flex-row">
              <aside className="w-full shrink-0 lg:w-72">
                <div className="sticky top-20 rounded-xl border border-gray-100 bg-white p-5 shadow-card">
                  <h2 className="mb-4 text-sm font-bold text-gray-900">Filter Resources</h2>
                  <form method="GET" className="space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Search</label>
                      <input name="search" defaultValue={params.search ?? ""} placeholder="Title, keyword..." className="form-input" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Author</label>
                      <input name="author" defaultValue={params.author ?? ""} placeholder="Author name..." className="form-input" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Thematic Area</label>
                      <select name="thematicArea" defaultValue={params.thematicArea ?? ""} className="form-input">
                        <option value="">All Thematic Areas</option>
                        {taxonomy.thematicAreas.map((area) => <option key={area.id} value={area.slug}>{area.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Community</label>
                      <select name="communityId" defaultValue={params.communityId ?? ""} className="form-input">
                        <option value="">All communities</option>
                        {communitys.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Region</label>
                      <select name="region" defaultValue={params.region ?? ""} className="form-input">
                        <option value="">All Regions</option>
                        {UGANDA_REGIONS.map((region) => <option key={region} value={region}>{region}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Resource Type</label>
                      <select name="type" defaultValue={params.type ?? ""} className="form-input">
                        <option value="">All Types</option>
                        {taxonomy.resourceTypes.map((type) => <option key={type.id} value={type.name}>{type.name}</option>)}
                      </select>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button type="submit" className="flex-1 rounded-lg bg-primary-700 py-2 text-sm font-semibold text-white hover:bg-primary-800">Apply</button>
                      {hasFilters && <Link href="/resources" className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50">Clear</Link>}
                    </div>
                  </form>
                </div>
              </aside>
              <div className="min-w-0 flex-1">
                <div className="mb-5">
                  <p className="text-sm text-gray-500"><span className="font-bold text-gray-800">{resources.length}</span> resources found</p>
                </div>
                {resources.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {resources.map((resource) => <ResourceCard key={resource.id} resource={resource} />)}
                  </div>
                ) : (
                  <EmptyState title="No resources found" message="Try adjusting your filters." icon="📄" action={{ label: "Clear Filters", href: "/resources" }} />
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
