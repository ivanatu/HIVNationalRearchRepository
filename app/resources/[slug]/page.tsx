import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import Badge from "@/components/shared/Badge";
import { getResourceBySlug } from "@/lib/data/resources";
import { getCommunityBySlug } from "@/lib/data/communities";
import { getTaxonomy } from "@/lib/data/taxonomy";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug);
  if (!resource) return { title: "Resource Not Found" };
  return { title: resource.title, description: resource.summary };
}

const typeColors: Record<string, "green" | "blue" | "purple" | "amber" | "gray"> = {
  Report: "blue",
  "Policy Brief": "purple",
  "Case Study": "amber",
  "Practical Guide": "green",
  "Training Material": "green",
  Dataset: "gray",
};

export default async function ResourceDetailPage({ params }: Props) {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug);
  if (!resource || !resource.published) notFound();

  const color = typeColors[resource.type] ?? "gray";
  const [community, taxonomy] = await Promise.all([
    resource.communityId
      ? getCommunityBySlug(resource.communityId)
      : Promise.resolve(null),
    getTaxonomy(),
  ]);
  const thematicArea = taxonomy.thematicAreas.find((area) => area.slug === resource.thematicArea);
  const uploadedFiles = [
    ...(resource.file ? [resource.file] : []),
    ...(resource.files ?? []),
  ];

  return (
    <>
      <Header />
      <main>
        {/* Breadcrumbs */}
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <nav className="flex items-center gap-2 text-sm text-gray-500">
              <Link href="/" className="hover:text-primary-700">Home</Link>
              <span>/</span>
              <Link href="/resources" className="hover:text-primary-700">Resources</Link>
              <span>/</span>
              <span className="text-gray-800 font-medium truncate max-w-xs">{resource.title}</span>
            </nav>
          </div>
        </div>

        {/* Header */}
        <section className="bg-primary-800 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Badge label={resource.type} color={color} size="md" />
            <h1 className="text-3xl lg:text-4xl font-extrabold mt-3 mb-3 leading-tight">{resource.title}</h1>
            <p className="text-green-200 text-lg max-w-3xl">{resource.abstract || resource.summary}</p>
            {resource.dateOfIssue && (
              <p className="text-green-300 text-sm mt-3">Date of issue: {resource.dateOfIssue}</p>
            )}
          </div>
        </section>

        <section className="py-10 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                {(resource.abstract || resource.summary) && (
                  <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-card">
                    <h2 className="font-bold text-gray-900 text-lg mb-4">Abstract</h2>
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{resource.abstract || resource.summary}</p>
                  </div>
                )}
                {resource.description && (
                  <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-card">
                    <h2 className="font-bold text-gray-900 text-lg mb-4">Full Description</h2>
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{resource.description}</p>
                  </div>
                )}
                {resource.subjectKeywords.length > 0 && (
                  <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-card">
                    <h2 className="font-bold text-gray-900 text-lg mb-4">Subject Keywords</h2>
                    <div className="flex flex-wrap gap-2">
                      {resource.subjectKeywords.map((keyword) => (
                        <span key={keyword} className="rounded-full border border-primary-100 bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700">{keyword}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-5">
                <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-card">
                  <h3 className="font-bold text-gray-900 text-sm mb-4">Resource Details</h3>
                  <dl className="space-y-3 text-sm">
                    <div>
                      <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Author</dt>
                      <dd className="mt-0.5 text-gray-700">{resource.author}</dd>
                    </div>
                    {resource.otherAuthors.length > 0 && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Other Authors</dt>
                        <dd className="mt-0.5 text-gray-700">{resource.otherAuthors.join("; ")}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</dt>
                      <dd className="mt-0.5"><Badge label={resource.type} color={color} /></dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Thematic Area</dt>
                      <dd className="mt-0.5 text-gray-700">
                        <Link href={`/thematic-areas/${resource.thematicArea}`} className="text-primary-700 hover:underline">
                          {thematicArea?.name ?? resource.thematicArea}
                        </Link>
                      </dd>
                    </div>
                    {community && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">community</dt>
                        <dd className="mt-0.5">
                          <Link href={`/community/${community.slug}`} className="text-primary-700 hover:underline">{community.name}</Link>
                        </dd>
                      </div>
                    )}
                    {resource.region && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Region</dt>
                        <dd className="mt-0.5 text-gray-700">{resource.region}</dd>
                      </div>
                    )}
                    {resource.status && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</dt>
                        <dd className="mt-0.5 text-gray-700">{resource.status}</dd>
                      </div>
                    )}
                    {resource.otherTitles.length > 0 && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Other Titles</dt>
                        <dd className="mt-0.5 text-gray-700">{resource.otherTitles.join("; ")}</dd>
                      </div>
                    )}
                    {resource.publisher && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Publisher</dt>
                        <dd className="mt-0.5 text-gray-700">{resource.publisher}</dd>
                      </div>
                    )}
                    {resource.placeOfPublication && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Place of Publication</dt>
                        <dd className="mt-0.5 text-gray-700">{resource.placeOfPublication}</dd>
                      </div>
                    )}
                    {resource.citation && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Citation</dt>
                        <dd className="mt-0.5 text-gray-700">{resource.citation}</dd>
                      </div>
                    )}
                    {resource.seriesReportNumbers.length > 0 && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Series / Report Number</dt>
                        <dd className="mt-0.5 text-gray-700">{resource.seriesReportNumbers.join("; ")}</dd>
                      </div>
                    )}
                    {resource.identifiers.length > 0 && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Identifiers</dt>
                        <dd className="mt-0.5 space-y-1 text-gray-700">
                          {resource.identifiers.map((identifier, index) => (
                            <div key={`${identifier.type}-${identifier.value}-${index}`}>{identifier.type}: {identifier.value}</div>
                          ))}
                        </dd>
                      </div>
                    )}
                    {resource.sponsors.length > 0 && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Sponsors</dt>
                        <dd className="mt-0.5 text-gray-700">{resource.sponsors.join("; ")}</dd>
                      </div>
                    )}
                    {resource.dateOfIssue && (
                      <div>
                        <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Date of Issue</dt>
                        <dd className="text-gray-700 mt-0.5">{resource.dateOfIssue}</dd>
                      </div>
                    )}
                  </dl>

                  {/* Download / External link */}
                  <div className="mt-5 space-y-2">
                    {uploadedFiles.map((file) => (
                      <a
                        key={file.key}
                        // href={file.url}
                        href={`/api/resources/${resource.slug}/file?key=${encodeURIComponent(file.key)}`}
                        download={file.originalName}
                        className="block w-full rounded-lg border border-primary-700 px-3 py-2.5 text-center text-sm font-semibold text-primary-700 transition-colors hover:bg-primary-50"
                      >
                        ↓ Download {file.originalName}
                        <span className="mt-1 block text-xs font-normal">
                          {file.fileType} · {file.mimeType}
                        </span>
                      </a>
                    ))}
                    {resource.fileUrl &&
                      !uploadedFiles.some((file) => file.url === resource.fileUrl) && (
                        <a
                          href={resource.fileUrl}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block w-full rounded-lg bg-primary-700 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-primary-800"
                        >
                          📄 Download Resource
                        </a>
                      )}
                    {resource.externalUrl && (
                      <a href={resource.externalUrl} target="_blank" rel="noopener noreferrer"
                        className="block w-full text-center py-2.5 border border-primary-700 text-primary-700 font-semibold rounded-lg hover:bg-primary-50 transition-colors text-sm">
                        🔗 View Online
                      </a>
                    )}
                    {!uploadedFiles.length && !resource.fileUrl && !resource.externalUrl && (
                      <p className="text-xs text-gray-400 text-center">No download link available for this resource.</p>
                    )}
                  </div>
                </div>

                <div className="bg-primary-50 rounded-xl border border-primary-100 p-5 text-center">
                  <p className="text-sm text-primary-700 mb-3">Have a question about this research resource?</p>
                  <Link href="/contact" className="inline-flex items-center px-4 py-2 bg-primary-700 text-white font-semibold rounded-lg hover:bg-primary-800 transition-colors text-sm">
                    Contact us
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
