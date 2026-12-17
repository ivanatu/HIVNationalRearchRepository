import type { Metadata } from "next";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import ThematicAreaCard from "@/components/public/ThematicAreaCard";
import { getTaxonomy } from "@/lib/data/taxonomy";
import { getPublishedResources } from "@/lib/data/resources";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "HIV Research Thematic Areas",
  description: "Browse Uganda HIV research resources by national thematic area.",
};

export default async function ThematicAreasPage() {
  const [taxonomy, resources] = await Promise.all([
    getTaxonomy(),
    getPublishedResources(),
  ]);

  return (
    <>
      <Header />
      <main>
        <section className="bg-primary-800 py-12 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-primary-300">Browse research</p>
            <h1 className="mb-2 text-3xl font-extrabold">HIV Research Thematic Areas</h1>
            <p className="max-w-2xl text-green-200">Explore research publications and evidence organized by Uganda&apos;s HIV and AIDS priorities.</p>
          </div>
        </section>
        <section className="min-h-screen bg-gray-50 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
              <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">Thematic areas will be available soon.</p>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
