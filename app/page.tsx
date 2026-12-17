import Link from "next/link";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import ResourceCard from "@/components/public/ResourceCard";
import { getPublishedResources } from "@/lib/data/resources";
import { getPublishedCommunities } from "@/lib/data/communities";
import { getTaxonomy } from "@/lib/data/taxonomy";
import ThematicAreaCard from "@/components/public/ThematicAreaCard";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Uganda HIV Research Repository",
  description: "Discover HIV research, policy, programme evidence and datasets from Uganda.",
};

export default async function HomePage() {
  const [resources, community, taxonomy] = await Promise.all([
    getPublishedResources(), getPublishedCommunities(), getTaxonomy(),
  ]);
  const featuredResources = resources.filter((item) => item.featured).slice(0, 6);

  return (
    <>
      <Header />
      <main>
        <section className="relative overflow-hidden bg-[#15334d] text-white">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-4xl text-center">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">Uganda HIV Research Repository</h1>
              <p className="mx-auto mt-5 max-w-3xl text-lg leading-8 text-blue-100">
                Search, discover and access HIV research, programme evidence, policy documents and datasets produced for Uganda.
              </p>
              <form action="/search" method="GET" className="mx-auto mt-9 flex max-w-3xl flex-col gap-2 rounded-xl bg-white p-2 shadow-2xl sm:flex-row">
                <input name="q" type="search" placeholder="Search by title, author, topic or district…" className="min-h-12 flex-1 rounded-lg px-4 text-gray-900 outline-none" />
                <button type="submit" className="rounded-lg bg-primary-700 px-7 py-3 font-semibold text-white hover:bg-primary-800">Search</button>
              </form>
              <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-blue-100">
                <Link href="/resources" className="hover:text-white underline-offset-4 hover:underline">Browse all resources</Link>
                <Link href="/thematic-areas" className="hover:text-white underline-offset-4 hover:underline">Explore thematic areas</Link>
                <Link href="/contact" className="hover:text-white underline-offset-4 hover:underline">Submit a new item</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-gray-200 bg-white">
          <div className="mx-auto grid max-w-5xl grid-cols-2 divide-x divide-gray-200 px-4 sm:px-6 md:grid-cols-3">
            {[{label:"Research items",value:resources.length},{label:"Thematic areas",value:taxonomy.thematicAreas.length},{label:"Community",value:community.length}].map((stat) => (
              <div key={stat.label} className="px-4 py-7 text-center sm:px-8">
                <div className="text-3xl font-bold text-primary-700">{stat.value}</div>
                <div className="mt-1 text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-gray-50 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-7 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-primary-700">Browse the evidence</p>
                <h2 className="mt-1 text-3xl font-bold text-gray-900">Thematic Areas</h2>
                <p className="mt-2 max-w-2xl text-sm text-gray-500">Explore HIV research and publications organized by Uganda&apos;s national thematic priorities.</p>
              </div>
              <Link href="/thematic-areas" className="shrink-0 text-sm font-semibold text-primary-700 hover:text-primary-900">All areas →</Link>
            </div>
            {taxonomy.thematicAreas.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {taxonomy.thematicAreas.map((area) => (
                  <ThematicAreaCard
                    key={area.id}
                    area={area}
                    resourceCount={resources.filter((resource) => resource.thematicArea === area.slug).length}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">Thematic areas will be available soon.</div>
            )}
          </div>
        </section>

        <section className="bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-7 flex items-end justify-between gap-4">
              <div><p className="text-sm font-semibold uppercase tracking-wider text-primary-700">Recently added</p><h2 className="mt-1 text-3xl font-bold text-gray-900">Featured research</h2></div>
              <Link href="/resources" className="text-sm font-semibold text-primary-700 hover:text-primary-900">View all resources →</Link>
            </div>
            {featuredResources.length ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{featuredResources.map((resource) => <ResourceCard key={resource.id} resource={resource} />)}</div>
            ) : (
              <div className="rounded-xl border border-gray-200 p-8 text-center text-gray-500">No published resources are available yet.</div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
