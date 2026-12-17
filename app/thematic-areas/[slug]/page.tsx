import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import ResourceCard from "@/components/public/ResourceCard";
import EmptyState from "@/components/shared/EmptyState";
import { getTaxonomy } from "@/lib/data/taxonomy";
import { filterResources } from "@/lib/data/resources";
import { getPublishedCommunities } from "@/lib/data/communities";
import { UGANDA_REGIONS } from "@/lib/geography/nominatim";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const taxonomy = await getTaxonomy();
  const area = taxonomy.thematicAreas.find((item) => item.slug === slug);
  return {
    title: area ? `${area.name} Research` : "Thematic Area Not Found",
  };
}

export default async function ThematicAreaDetailPage({
  params,
  searchParams,
}: PageProps) {
  const [{ slug }, query, taxonomy] = await Promise.all([
    params,
    searchParams,
    getTaxonomy(),
  ]);
  const area = taxonomy.thematicAreas.find((item) => item.slug === slug);
  if (!area) notFound();

  const [resources, communitys] = await Promise.all([
    filterResources({
      thematicArea: area.slug,
      search: query.search,
      author: query.author,
      status: query.status,
      region: query.region,
      communityId: query.communityId,
    }, true),
    getPublishedCommunities(),
  ]);
  const hasFilters = Boolean(query.search || query.author || query.status || query.region || query.communityId);

  return (
    <>
      <Header />
      <main>
        <section className="bg-primary-800 py-12 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Link href="/thematic-areas" className="mb-3 inline-block text-sm text-primary-200 hover:text-white">← All Thematic Areas</Link>
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-primary-300">Thematic Area</p>
            <h1 className="mb-2 text-3xl font-extrabold">{area.name}</h1>
            <p className="max-w-2xl text-green-200">Search HIV research resources associated with this thematic area.</p>
          </div>
        </section>
        <section className="min-h-screen bg-gray-50 py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-8 lg:flex-row">
              <aside className="w-full shrink-0 lg:w-72">
                <div className="sticky top-20 rounded-xl border border-gray-100 bg-white p-5 shadow-card">
                  <h2 className="mb-4 text-sm font-bold text-gray-900">Search Resources</h2>
                  <form method="GET" className="space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Search</label>
                      <input name="search" defaultValue={query.search ?? ""} placeholder="Title or keyword..." className="form-input" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Author</label>
                      <input name="author" defaultValue={query.author ?? ""} placeholder="Author name..." className="form-input" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Status</label>
                      <select name="status" defaultValue={query.status ?? ""} className="form-input">
                        <option value="">All Statuses</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">Region</label>
                      <select name="region" defaultValue={query.region ?? ""} className="form-input">
                        <option value="">All Regions</option>
                        {UGANDA_REGIONS.map((region) => <option key={region} value={region}>{region}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-gray-600">community</label>
                      <select name="communityId" defaultValue={query.communityId ?? ""} className="form-input">
                        <option value="">All communitys</option>
                        {communitys.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
                      </select>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button type="submit" className="flex-1 rounded-lg bg-primary-700 py-2 text-sm font-semibold text-white hover:bg-primary-800">Apply</button>
                      {hasFilters && <Link href={`/thematic-areas/${area.slug}`} className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50">Clear</Link>}
                    </div>
                  </form>
                </div>
              </aside>
              <div className="min-w-0 flex-1">
                <p className="mb-5 text-sm text-gray-500"><span className="font-bold text-gray-800">{resources.length}</span> resources found</p>
                {resources.length ? (
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {resources.map((resource) => <ResourceCard key={resource.id} resource={resource} />)}
                  </div>
                ) : (
                  <EmptyState title="No resources found" message="Try adjusting your search or filters." icon="📄" action={{ label: "Clear Filters", href: `/thematic-areas/${area.slug}` }} />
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
