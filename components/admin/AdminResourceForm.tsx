"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  useState,
  type FormEvent,
} from "react";

import type {
  Resource,
  ResourceIdentifier,
} from "@/lib/types";
import {
  RESOURCE_IDENTIFIER_TYPES,
} from "@/lib/resource-constants";
import type {
  Community,
  TaxonomyItem,
} from "@/lib/types";
import { UGANDA_REGIONS } from "@/lib/geography/nominatim";

import AdminResourceWorkflow from "./AdminResourceWorkflow";
import ResourceWorkflowHistory from "./ResourceWorkflowHistory";
import ResourceFileUpload from "./ResourceFileUpload";

interface AdminResourceFormProps {
  resource: Partial<Resource>;
  mode?: "new" | "edit";
  resourceTypes?: string[];
  thematicAreas: TaxonomyItem[];
  communitys: Community[];
}

type FormMessage = {
  type: "success" | "error";
  text: string;
};

const DEFAULT_RESOURCE_TYPES = [
  "Report",
  "Guide",
  "Policy Brief",
  "Research Paper",
  "Case Study",
  "Manual",
  "Toolkit",
  "Article",
  "Video",
  "Presentation",
  "Dataset",
  "Website",
];

const editableStatuses = [
  "DRAFT",
  "REJECTED",
];

const elevatedRoles = [
  "SUPER_ADMIN",
  "ADMIN",
  "EDITOR",
];

interface EditableListFieldProps {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  inputClass: string;
  labelClass: string;
  placeholder: string;
  required?: boolean;
}

function EditableListField({
  label,
  values,
  onChange,
  inputClass,
  labelClass,
  placeholder,
  required = false,
}: EditableListFieldProps) {
  const rows = values.length ? values : [""];

  return (
    <div>
      <label className={labelClass}>{label}{required ? " *" : ""}</label>
      <div className="space-y-2">
        {rows.map((value, index) => (
          <div className="flex gap-2" key={`${label}-${index}`}>
            <input
              type="text"
              required={required}
              className={inputClass}
              value={value}
              onChange={(event) => {
                const next = [...rows];
                next[index] = event.target.value;
                onChange(next);
              }}
              placeholder={placeholder}
            />
            {rows.length > 1 && (
              <button
                type="button"
                onClick={() => onChange(rows.filter((_, rowIndex) => rowIndex !== index))}
                className="rounded-lg border border-gray-200 px-3 text-sm text-gray-500 hover:bg-gray-50"
                aria-label={`Remove ${label.toLowerCase()} ${index + 1}`}
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...rows, ""])}
        className="mt-2 text-xs font-semibold text-primary-700 hover:text-primary-900"
      >
        + Add more
      </button>
    </div>
  );
}

export default function AdminResourceForm({
  resource,
  mode = "edit",
  resourceTypes = DEFAULT_RESOURCE_TYPES,
  thematicAreas,
  communitys,
}: AdminResourceFormProps) {
  const router = useRouter();

  const { data: session } =
    useSession();

const canEditResource =
  (session?.user?.role === "SUBMITTER"
    ? !resource.published &&
      editableStatuses.includes(
        resource.workflowStatus ?? "DRAFT"
      )
    : elevatedRoles.includes(
        session?.user?.role ?? ""
      ) ||
      editableStatuses.includes(
        resource.workflowStatus ?? "DRAFT"
      ));

  const [form, setForm] =
    useState<Partial<Resource>>({
      title: "",
      author: "",
      otherAuthors: [],
      otherTitles: [],
      dateOfIssue: "",
      publisher: "",
      placeOfPublication: "",
      citation: "",
      seriesReportNumbers: [],
      identifiers: [],
      type: "",
      summary: "",
      abstract: "",
      subjectKeywords: [],
      sponsors: [],
      thematicArea: "",
      communityId: "",
      region: "",
      description: "",
      fileUrl: "",
      externalUrl: "",
      publicationDate: "",
      featured: false,
      published: false,
      ...resource,
    });

  const [saving, setSaving] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [message, setMessage] =
    useState<FormMessage | null>(null);

  const isNew = mode === "new";

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800 outline-none transition focus:border-primary-400 focus:bg-white focus:ring-2 focus:ring-primary-100 disabled:cursor-not-allowed disabled:opacity-60";

  const labelClass =
    "mb-1 block text-xs font-semibold text-gray-600";

  function updateField<
    K extends keyof Resource,
  >(
    field: K,
    value: Resource[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function getErrorMessage(
    body: unknown,
    fallback: string
  ): string {
    if (
      typeof body !== "object" ||
      body === null
    ) {
      return fallback;
    }

    if (
      "error" in body &&
      typeof body.error === "string"
    ) {
      return body.error;
    }

    if (
      "error" in body &&
      typeof body.error === "object" &&
      body.error !== null &&
      "message" in body.error &&
      typeof body.error.message ===
        "string"
    ) {
      return body.error.message;
    }

    if (
      "message" in body &&
      typeof body.message === "string"
    ) {
      return body.message;
    }

    return fallback;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!isNew && !canEditResource) {
      setMessage({
        type: "error",
        text: "Published resources cannot be edited.",
      });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const endpoint = isNew
        ? "/api/resources"
        : `/api/resources/${resource.slug}`;

      const method = isNew
        ? "POST"
        : "PUT";

      const response = await fetch(
        endpoint,
        {
          method,
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            title:
              form.title?.trim() ?? "",
            author:
              form.author?.trim() ?? "",
            otherAuthors:
              (form.otherAuthors ?? []).map((value) => value.trim()).filter(Boolean),
            otherTitles:
              (form.otherTitles ?? []).map((value) => value.trim()).filter(Boolean),
            dateOfIssue:
              form.dateOfIssue ?? "",
            publisher:
              form.publisher?.trim() ?? "",
            placeOfPublication:
              form.placeOfPublication?.trim() ?? "",
            citation:
              form.citation?.trim() ?? "",
            seriesReportNumbers:
              (form.seriesReportNumbers ?? []).map((value) => value.trim()).filter(Boolean),
            identifiers:
              (form.identifiers ?? []).filter((item) => item.value.trim()).map((item) => ({
                ...item,
                value: item.value.trim(),
              })),
            subjectKeywords:
              (form.subjectKeywords ?? []).map((value) => value.trim()).filter(Boolean),
            sponsors:
              (form.sponsors ?? []).map((value) => value.trim()).filter(Boolean),
            thematicArea:
              form.thematicArea ?? "",
            communityId:
              form.communityId ?? "",
            region:
              form.region ?? "",
            type:
              form.type?.trim() ?? "",
            abstract:
              form.abstract?.trim() ?? "",
            summary:
              form.abstract?.trim() ?? "",
            description:
              form.description?.trim() ??
              "",
            fileUrl:
              form.fileUrl?.trim() ?? "",
            externalUrl:
              form.externalUrl?.trim() ??
              "",
            publicationDate:
              form.dateOfIssue ?? "",
            featured:
              Boolean(form.featured),
            // published:
            //   Boolean(form.published),
          }),
        }
      );

      const body =
        (await response
          .json()
          .catch(() => null)) as {
          data?: Resource;
          message?: string;
          error?:
            | string
            | {
                message?: string;
              };
        } | null;

      if (!response.ok) {
        setMessage({
          type: "error",
          text: getErrorMessage(
            body,
            "Failed to save resource."
          ),
        });

        return;
      }

      setMessage({
        type: "success",
        text: isNew
          ? "Resource created successfully."
          : "Resource updated successfully.",
      });

      if (
        isNew &&
        body?.data?.slug
      ) {
        router.push(
          `/admin/resources/${body.data.slug}`
        );
      }

      router.refresh();
    } catch (error) {
      console.error(
        "Resource save error:",
        error
      );

      setMessage({
        type: "error",
        text:
          "A network error occurred while saving the resource.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (
      !resource.slug ||
      isNew
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        `Delete "${form.title}"? This action cannot be undone.`
      );

    if (!confirmed) {
      return;
    }

    setDeleting(true);
    setMessage(null);

    try {
      const response = await fetch(
        `/api/resources/${resource.slug}`,
        {
          method: "DELETE",
        }
      );

      const body =
        (await response
          .json()
          .catch(() => null)) as unknown;

      if (!response.ok) {
        setMessage({
          type: "error",
          text: getErrorMessage(
            body,
            "Failed to delete resource."
          ),
        });

        return;
      }

      router.push("/admin/resources");
      router.refresh();
    } catch (error) {
      console.error(
        "Resource delete error:",
        error
      );

      setMessage({
        type: "error",
        text:
          "A network error occurred while deleting the resource.",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit}>
        {message && (
          <div
            role="alert"
            className={`mb-6 rounded-lg border px-4 py-3 text-sm font-medium ${
              message.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message.type === "success" ? "✓" : "✗"} {message.text}
          </div>
        )}

        {!isNew && !canEditResource && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800"
          >
            This resource is published or is not available for editing.
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <section className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="mb-4 text-sm font-bold text-gray-900">
                Resource Details
              </h2>

              <div className="space-y-4">
                <div>
                  <label htmlFor="resource-author" className={labelClass}>Author *</label>
                  <input
                    id="resource-author"
                    type="text"
                    required
                    className={inputClass}
                    value={form.author ?? ""}
                    onChange={(event) => updateField("author", event.target.value)}
                    placeholder="Primary author"
                  />
                </div>

                <EditableListField
                  label="Other Authors"
                  values={form.otherAuthors ?? []}
                  onChange={(values) => updateField("otherAuthors", values)}
                  inputClass={inputClass}
                  labelClass={labelClass}
                  placeholder="Additional author"
                />

                <div>
                  <label htmlFor="resource-title" className={labelClass}>
                    Title *
                  </label>

                  <input
                    id="resource-title"
                    type="text"
                    required
                    className={inputClass}
                    value={form.title ?? ""}
                    onChange={(event) =>
                      updateField("title", event.target.value)
                    }
                    placeholder="Enter the title"
                  />
                </div>

                <EditableListField
                  label="Other Titles"
                  values={form.otherTitles ?? []}
                  onChange={(values) => updateField("otherTitles", values)}
                  inputClass={inputClass}
                  labelClass={labelClass}
                  placeholder="Alternative title"
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="date-of-issue" className={labelClass}>Date of Issue *</label>
                    <input
                      id="date-of-issue"
                      type="date"
                      required
                      className={inputClass}
                      value={form.dateOfIssue ?? ""}
                      onChange={(event) => {
                        updateField("dateOfIssue", event.target.value);
                        updateField("publicationDate", event.target.value);
                      }}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="resource-thematic-area" className={labelClass}>Thematic Area *</label>
                      <select
                        id="resource-thematic-area"
                        required
                        className={inputClass}
                        value={form.thematicArea ?? ""}
                        onChange={(event) => updateField("thematicArea", event.target.value)}
                      >
                        <option value="">Select thematic area</option>
                        {thematicAreas.map((area) => <option key={area.id} value={area.slug}>{area.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="resource-community" className={labelClass}>Community</label>
                      <select
                        id="resource-community"
                        className={inputClass}
                        value={form.communityId ?? ""}
                        onChange={(event) => updateField("communityId", event.target.value)}
                      >
                        <option value="">Select community</option>
                        {communitys.map((community) => (
                          <option key={community.id} value={community.slug}>{community.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="resource-region" className={labelClass}>Region *</label>
                      <select
                        id="resource-region"
                        required
                        className={inputClass}
                        value={form.region ?? ""}
                        onChange={(event) => updateField("region", event.target.value)}
                      >
                        <option value="">Select region</option>
                        {UGANDA_REGIONS.map((region) => <option key={region} value={region}>{region}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="resource-type" className={labelClass}>Resource Type *</label>
                    <select
                      id="resource-type"
                      required
                      className={inputClass}
                      value={form.type ?? ""}
                      onChange={(event) => updateField("type", event.target.value)}
                    >
                      <option value="">Select resource type</option>
                      {resourceTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="resource-publisher" className={labelClass}>Publisher</label>
                    <input
                      id="resource-publisher"
                      type="text"
                      className={inputClass}
                      value={form.publisher ?? ""}
                      onChange={(event) => updateField("publisher", event.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="place-of-publication" className={labelClass}>Place of Publication</label>
                    <input
                      id="place-of-publication"
                      type="text"
                      className={inputClass}
                      value={form.placeOfPublication ?? ""}
                      onChange={(event) => updateField("placeOfPublication", event.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="resource-citation" className={labelClass}>Citation</label>
                  <textarea
                    id="resource-citation"
                    rows={2}
                    className={inputClass}
                    value={form.citation ?? ""}
                    onChange={(event) => updateField("citation", event.target.value)}
                  />
                </div>

                <EditableListField
                  label="Series / Report Number"
                  values={form.seriesReportNumbers ?? []}
                  onChange={(values) => updateField("seriesReportNumbers", values)}
                  inputClass={inputClass}
                  labelClass={labelClass}
                  placeholder="Series or report number"
                />

                <div>
                  <label className={labelClass}>Identifiers</label>
                  <div className="space-y-2">
                    {(form.identifiers?.length ? form.identifiers : [{ type: "ISBN" as const, value: "" }]).map((identifier, index) => (
                      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]" key={`identifier-${index}`}>
                        <select
                          className={inputClass}
                          value={identifier.type}
                          aria-label={`Identifier type ${index + 1}`}
                          onChange={(event) => {
                            const identifiers = [...(form.identifiers ?? [{ type: "ISBN" as const, value: "" }])];
                            identifiers[index] = { ...identifier, type: event.target.value as ResourceIdentifier["type"] };
                            updateField("identifiers", identifiers);
                          }}
                        >
                          {RESOURCE_IDENTIFIER_TYPES.map((type) => (
                            <option key={type} value={type}>{type === "Government Document" ? "Gov't Doc" : type}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          className={inputClass}
                          value={identifier.value}
                          aria-label={`Identifier number ${index + 1}`}
                          placeholder="Identifier number"
                          onChange={(event) => {
                            const identifiers = [...(form.identifiers ?? [{ type: "ISBN" as const, value: "" }])];
                            identifiers[index] = { ...identifier, value: event.target.value };
                            updateField("identifiers", identifiers);
                          }}
                        />
                        {(form.identifiers?.length ?? 0) > 1 && (
                          <button
                            type="button"
                            onClick={() => updateField("identifiers", form.identifiers!.filter((_, rowIndex) => rowIndex !== index))}
                            className="rounded-lg border border-gray-200 px-3 text-sm text-gray-500 hover:bg-gray-50"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => updateField("identifiers", [...(form.identifiers ?? []), { type: "ISBN", value: "" }])}
                    className="mt-2 text-xs font-semibold text-primary-700 hover:text-primary-900"
                  >
                    + Add more
                  </button>
                </div>

                <EditableListField
                  label="Subject Keywords"
                  values={form.subjectKeywords ?? []}
                  onChange={(values) => updateField("subjectKeywords", values)}
                  inputClass={inputClass}
                  labelClass={labelClass}
                  placeholder="Subject keyword"
                  required
                />

                <EditableListField
                  label="Sponsors"
                  values={form.sponsors ?? []}
                  onChange={(values) => updateField("sponsors", values)}
                  inputClass={inputClass}
                  labelClass={labelClass}
                  placeholder="Sponsor"
                />

                <div>
                  <label htmlFor="resource-abstract" className={labelClass}>
                    Abstract *
                  </label>

                  <textarea
                    id="resource-abstract"
                    required
                    rows={5}
                    className={inputClass}
                    value={form.abstract ?? ""}
                    onChange={(event) =>
                      updateField("abstract", event.target.value)
                    }
                    placeholder="Enter the resource abstract"
                  />
                </div>

                <div>
                  <label htmlFor="resource-description" className={labelClass}>
                    Full Description *
                  </label>

                  <textarea
                    id="resource-description"
                    required
                    rows={8}
                    className={inputClass}
                    value={form.description ?? ""}
                    onChange={(event) =>
                      updateField("description", event.target.value)
                    }
                    placeholder="Provide the full description of the resource"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="mb-4 text-sm font-bold text-gray-900">
                Resource Access
              </h2>

              <div className="space-y-4">
                <div>
                  <label htmlFor="file-url" className={labelClass}>
                    File URL or Local Path
                  </label>

                  {/* <input
                  id="file-url"
                  type="text"
                  className={inputClass}
                  value={form.fileUrl ?? ""}
                  onChange={(event) =>
                    updateField(
                      "fileUrl",
                      event.target.value
                    )
                  }
                  placeholder="/uploads/resources/report.pdf"
                /> */}

                  <p className="mt-1 text-xs text-gray-400">
                    Use this for an uploaded PDF, document, dataset or other
                    local file.
                  </p>
                </div>

                <div>
                  <label htmlFor="external-url" className={labelClass}>
                    External URL
                  </label>

                  <input
                    id="external-url"
                    type="url"
                    className={inputClass}
                    value={form.externalUrl ?? ""}
                    onChange={(event) =>
                      updateField("externalUrl", event.target.value)
                    }
                    placeholder="https://example.org/resource"
                  />

                  <p className="mt-1 text-xs text-gray-400">
                    Use this when the resource is hosted on another website.
                  </p>
                </div>
              </div>
            </section>

          </div>

          <aside className="space-y-4">
            <section className="rounded-xl border border-gray-200 bg-white p-5">
              <h3 className="mb-4 text-sm font-bold text-gray-900">
                Visibility
              </h3>

              <div className="space-y-3">
                {/* <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={
                    Boolean(form.published)
                  }
                  onChange={(event) =>
                    updateField(
                      "published",
                      event.target.checked
                    )
                  }
                  className="h-4 w-4 rounded accent-primary-700"
                />

                <span className="text-sm text-gray-700">
                  Published
                </span>
              </label> */}
                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-xs font-semibold text-gray-500">
                    Workflow Status
                  </p>

                  <p className="mt-1 text-sm font-bold text-gray-900">
                    {form.workflowStatus?.replaceAll("_", " ") ?? "DRAFT"}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Publishing is controlled by the review and approval
                    workflow.
                  </p>
                </div>

                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(form.featured)}
                    onChange={(event) =>
                      updateField("featured", event.target.checked)
                    }
                    className="h-4 w-4 rounded accent-primary-700"
                  />

                  <span className="text-sm text-gray-700">Featured</span>
                </label>
              </div>
            </section>

            <section className="rounded-xl border border-gray-200 bg-white p-5">
              <h3 className="mb-3 text-sm font-bold text-gray-900">
                Resource Summary
              </h3>

              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-gray-500">Type</dt>

                  <dd className="max-w-[150px] truncate font-semibold text-gray-800">
                    {form.type || "Not set"}
                  </dd>
                </div>

                <div className="flex justify-between gap-3">
                  <dt className="text-gray-500">Access</dt>

                  <dd className="font-semibold text-gray-800">
                    {form.fileUrl
                      ? "File"
                      : form.externalUrl
                        ? "External"
                        : "Not set"}
                  </dd>
                </div>

                <div className="flex justify-between gap-3">
                  <dt className="text-gray-500">Status</dt>

                  <dd className="font-semibold text-gray-800">
                    {form.published ? "Published" : "Draft"}
                  </dd>
                </div>
              </dl>
            </section>

            <div className="flex flex-col gap-2">
              {!isNew && resource.slug && (
                <AdminResourceWorkflow resource={resource as Resource} />
              )}
              <button
                type="submit"
                disabled={saving || deleting || (!isNew && !canEditResource)}
                className="w-full rounded-lg bg-primary-700 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving…"
                  : isNew
                    ? "Create Resource"
                    : "Save Changes"}
              </button>

              {!isNew && resource.slug && (
                <Link
                  href={`/resources/${resource.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full rounded-lg border border-gray-200 py-2 text-center text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
                >
                  Preview Public Page →
                </Link>
              )}

              <Link
                href="/admin/resources"
                className="w-full py-2 text-center text-sm text-gray-400 transition-colors hover:text-gray-600"
              >
                ← Back to Resources
              </Link>

              {!isNew && resource.slug && (
                <button
                  type="button"
                  disabled={deleting || saving || !canEditResource}
                  onClick={handleDelete}
                  className="w-full rounded-lg border border-red-100 py-2 text-sm font-medium text-red-500 transition-colors hover:border-red-300 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deleting ? "Deleting…" : "Delete Resource"}
                </button>
              )}
            </div>
          </aside>
        </div>
      </form>
      {!isNew && resource.slug && (
        <div className="mt-6">
          <ResourceFileUpload
            resourceSlug={resource.slug}
            file={resource.file}
            files={resource.files}
            disabled={!canEditResource}
          />
          <ResourceWorkflowHistory history={resource.workflowHistory ?? []} />
        </div>
      )}
    </div>
  );
}