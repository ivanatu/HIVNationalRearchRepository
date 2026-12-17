import type { Metadata } from "next";
import Link from "next/link";

import AdminResourceForm from "@/components/admin/AdminResourceForm";

import {
  getResourceBySlug,
} from "@/lib/data/resources";
import { getTaxonomy } from "@/lib/data/taxonomy";
import { getAllCommunities } from "@/lib/data/communities";
import { requireSession } from "@/lib/permissions";
import { notFound, redirect } from "next/navigation";

interface AdminResourcePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: AdminResourcePageProps): Promise<Metadata> {
  const { slug } = await params;

  if (slug === "new") {
    return {
      title: "New Resource",
    };
  }

  const resource =
    await getResourceBySlug(slug);

  return {
    title: resource
      ? `Edit: ${resource.title}`
      : "Resource Not Found",
  };
}

export default async function AdminResourcePage({
  params,
}: AdminResourcePageProps) {
  const { slug } = await params;
  const session = await requireSession();
  const [taxonomy, communitys] = await Promise.all([
    getTaxonomy(),
    getAllCommunities(),
  ]);
  const formOptions = {
    thematicAreas: taxonomy.thematicAreas,
    communitys,
    resourceTypes: taxonomy.resourceTypes.length
      ? taxonomy.resourceTypes.map((item) => item.name)
      : undefined,
  };

  if (slug === "new") {
    return (
      <div>
        <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500">
          <Link
            href="/admin/resources"
            className="transition-colors hover:text-primary-700"
          >
            Resources
          </Link>

          <span>/</span>

          <span className="font-medium text-gray-800">
            New Resource
          </span>
        </nav>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            New Resource
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Add a report, guide, policy brief, publication,
            dataset or external resource.
          </p>
        </div>

        <AdminResourceForm
          resource={{}}
          mode="new"
          {...formOptions}
        />
      </div>
    );
  }

  const resource =
    await getResourceBySlug(slug);

  if (!resource) {
    notFound();
  }

  if (
    session.user.role === "SUBMITTER" &&
    resource.createdBy !== session.user.id &&
    resource.submittedBy !== session.user.id
  ) {
    redirect("/admin/resources");
  }

  return (
    <div>
      <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500">
        <Link
          href="/admin/resources"
          className="transition-colors hover:text-primary-700"
        >
          Resources
        </Link>

        <span>/</span>

        <span className="max-w-xs truncate font-medium text-gray-800">
          {resource.title}
        </span>
      </nav>

      <div className="mb-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Edit Resource
            </h1>

            <p className="mt-1 max-w-3xl text-sm text-gray-500">
              {resource.summary}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                resource.published
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {resource.published
                ? "Published"
                : "Draft"}
            </span>

            {resource.featured && (
              <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
                Featured
              </span>
            )}
          </div>
        </div>
      </div>

      <AdminResourceForm
        resource={resource}
        mode="edit"
        {...formOptions}
      />
    </div>
  );
}