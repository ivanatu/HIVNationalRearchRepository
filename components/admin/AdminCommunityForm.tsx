"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Community } from "@/lib/types";
import Link from "next/link";
import { fetchDistrictMeta } from "@/lib/geo/ugandaGeo";

const COMMUNITY_TYPES = [
    "Government Institution",
    "International NGO",
    "Local NGO",
    "Development Bank / Donor",
    "Private Sector / Technology Provider",
    "Research / Academic Institution",
    "Farmer Organisation",
    "UN Agency",
];

const REGIONS = ["Central", "Eastern", "Northern", "Western"];

function DistrictCoverageField({
    value,
    onChange,
    inputClass,
}: {
    value: string[];
    onChange: (value: string[]) => void;
    inputClass: string;
}) {
    const [districts, setDistricts] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [open, setOpen] = useState(false);

    useEffect(() => {
        fetchDistrictMeta()
            .then((districtMeta) => {
                setDistricts(districtMeta.map(({ name }) => name));
            })
            .catch((loadError: unknown) => {
                console.error("Failed to load district coverage options:", loadError);
                setError("District options could not be loaded. Please try again later.");
            })
            .finally(() => setLoading(false));
    }, []);

    const options = ["National", ...districts].filter(
        (district) =>
            !value.includes(district) &&
            district.toLowerCase().includes(search.trim().toLowerCase())
    );

    function addDistrict(district: string) {
        onChange(
            district === "National"
                ? ["National"]
                : [...value.filter((item) => item !== "National"), district]
        );
        setSearch("");
    }

    return (
        <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">District Coverage</label>
            <div className="flex flex-wrap gap-2 mb-2">
                {value.map((district) => (
                    <span
                        key={district}
                        className="inline-flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-800"
                    >
                        {district}
                        <button
                            type="button"
                            onClick={() => onChange(value.filter((item) => item !== district))}
                            className="font-bold text-primary-500 hover:text-primary-800"
                            aria-label={`Remove ${district} from district coverage`}
                        >
                            ×
                        </button>
                    </span>
                ))}
            </div>
            <div className="relative">
                <input
                    type="search"
                    className={inputClass}
                    value={search}
                    onChange={(event) => {
                        setSearch(event.target.value);
                        setOpen(true);
                    }}
                    onFocus={() => setOpen(true)}
                    onKeyDown={(event) => {
                        if (event.key === "Escape") setOpen(false);
                    }}
                    placeholder={loading ? "Loading district options…" : "Search and select districts"}
                    aria-label="Search district coverage options"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={open}
                    aria-controls="district-coverage-options"
                />
                {open && (
                    <ul
                        id="district-coverage-options"
                        className="absolute z-10 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
                    >
                        {loading ? (
                            <li className="px-3 py-2 text-sm text-gray-500">Loading districts…</li>
                        ) : options.length ? (
                            options.map((district) => (
                                <li key={district}>
                                    <button
                                        type="button"
                                        className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-primary-50"
                                        onClick={() => addDistrict(district)}
                                    >
                                        {district}
                                    </button>
                                </li>
                            ))
                        ) : (
                            <li className="px-3 py-2 text-sm text-gray-500">
                                {error ?? "No matching districts."}
                            </li>
                        )}
                    </ul>
                )}
            </div>
            {error && <p className="mt-1 text-xs text-amber-700">{error}</p>}
        </div>
    );
}

interface Props {
    community: Partial<Community>;
    mode?: "edit" | "new";
}

export default function AdminCommunityForm({ community, mode = "edit" }: Props) {
    const router = useRouter();

    const [form, setForm] = useState<Partial<Community>>({
        name: "",
        type: COMMUNITY_TYPES[0],
        summary: "",
        description: "",
        website: "",
        email: "",
        phone: "",
        logo: "",
        region: "", district: "",
        regions: [],
        districtCoverage: [],
        featured: false,
        published: false,
        ...community,
    });

    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const set = <K extends keyof Community>(field: K, value: Community[K]) =>
        setForm((prev) => ({ ...prev, [field]: value }));

    const inputClass = "w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-100";
    const labelClass = "block text-xs font-semibold text-gray-600 mb-1";

    // function set<K extends keyof Community>(
    //     field: K,
    //     value: Community[K]
    //   ) {
    //     setForm((current) => ({
    //       ...current,
    //       [field]: value,
    //     }));
    //   }

    async function handleSubmit (e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSaving(true);
        setMsg(null);

        try {
            const isNew = mode === "new";
            const url = isNew ? "/api/communities" : `/api/communities/${community.slug}`;
            const payload = {
              name: form.name?.trim() ?? "",
              type: form.type?.trim() ?? COMMUNITY_TYPES[0],
              summary: form.summary?.trim() ?? "",
              description: form.description?.trim() ?? "",
              website: form.website?.trim() ?? "",
              email: form.email?.trim().toLowerCase() ?? "",
              phone: form.phone?.trim() ?? "",
              logo: form.logo?.trim() ?? "",
              region: form.region ?? "",
              district: form.district ?? "",
              regions: form.regions ?? [],
              districtCoverage: form.districtCoverage ?? [],
              featured: Boolean(form.featured),
              published: Boolean(form.published),
            };
            const res = await fetch(url, {
                method: isNew ? "POST" : "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const body = await res.json();

            if (!res.ok) {
        const errorMessage =
          typeof body.error === "string"
            ? body.error
            : body.error?.message ??
              body.message ??
              "Failed to save community.";

        setMsg({
          type: "error",
          text: errorMessage,
        });

        return;
      }

      setMsg({
        type: "success",
        text: isNew
          ? "Community created successfully."
          : "Community updated successfully.",
      });

      router.refresh();

      if (isNew && body.data?.slug) {
        router.push(
          `/admin/communities/${body.data.slug}`
        );
      }
        } catch {
            setMsg({ type: "error", text: "Network error. Please try again." });
        } finally {
            setSaving(false);
        }
    };

    async function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${form.name}"? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setDeleting(true);
    setMsg(null);

    try {
      const response = await fetch(
        `/api/communities/${community.slug}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        router.push("/admin/communities");
        router.refresh();
        return;
      }

      const body = await response.json();

      const errorMessage =
        typeof body.error === "string"
          ? body.error
          : body.error?.message ??
            body.message ??
            "Failed to delete community.";

      setMsg({
        type: "error",
        text: errorMessage,
      });
    } catch {
      setMsg({
        type: "error",
        text: "A network error occurred.",
      });
    } finally {
      setDeleting(false);
    }
  }

    // Region toggling
    const toggleRegion = (r: string) => {
        const current = form.regions ?? [];
        set("regions", current.includes(r) ? current.filter((x) => x !== r) : [...current, r]);
    };

    return (
        <form onSubmit={handleSubmit}>
            {msg && (
                <div className={`mb-6 px-4 py-3 rounded-lg text-sm font-medium ${msg.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}>
                    {msg.type === "success" ? "✓" : "✗"} {msg.text}
                </div>
            )}

            <div className="grid lg:grid-cols-3 gap-6">
                {/* ── Main column ── */}
                <div className="lg:col-span-2 space-y-5">

                    {/* Core identity */}
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <h2 className="font-bold text-gray-900 text-sm mb-4">Community Identity</h2>
                        <div className="space-y-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Name *</label>
                                    <input
                                        type="text"
                                        className={inputClass}
                                        value={form.name ?? ""}
                                        onChange={(e) => set("name", e.target.value)}
                                        required
                                        placeholder="e.g. Ministry of Agriculture"
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Type *</label>
                                    <select className={inputClass} value={form.type ?? ""} onChange={(e) => set("type", e.target.value)}>
                                        {COMMUNITY_TYPES.map((t) => <option key={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Summary *</label>
                                <textarea
                                    className={inputClass}
                                    rows={2}
                                    value={form.summary ?? ""}
                                    onChange={(e) => set("summary", e.target.value)}
                                    required
                                    placeholder="One-to-two sentence description"
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Full Description</label>
                                <textarea
                                    className={inputClass}
                                    rows={6}
                                    value={form.description ?? ""}
                                    onChange={(e) => set("description", e.target.value)}
                                    placeholder="Describe the organisation's mandate, activities, and contribution to HIV research in Uganda..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Contact info */}
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <h2 className="font-bold text-gray-900 text-sm mb-4">Contact Information</h2>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>Website</label>
                                <input type="url" className={inputClass} value={form.website ?? ""} onChange={(e) => set("website", e.target.value)} placeholder="https://..." />
                            </div>
                            <div>
                                <label className={labelClass}>Email</label>
                                <input type="email" className={inputClass} value={form.email ?? ""} onChange={(e) => set("email", e.target.value)} placeholder="info@organisation.org" />
                            </div>
                            <div>
                                <label className={labelClass}>Phone</label>
                                <input type="tel" className={inputClass} value={form.phone ?? ""} onChange={(e) => set("phone", e.target.value)} placeholder="+256 ..." />
                            </div>
                            <div>
                                <label className={labelClass}>Logo URL</label>
                                <input type="url" className={inputClass} value={form.logo ?? ""} onChange={(e) => set("logo", e.target.value)} placeholder="https://... (external image URL)" />
                                {form.logo && (
                                    <div className="mt-2 flex items-center gap-3">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={form.logo} alt="Logo preview" className="h-10 object-contain border border-gray-100 rounded-lg p-1 bg-white" />
                                        <span className="text-xs text-gray-400">Logo preview</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Geographic coverage */}
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <h2 className="font-bold text-gray-900 text-sm mb-4">Geographic Coverage</h2>
                        <div className="space-y-4">
                            <div>
                                <label className={labelClass}>Regions</label>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    {REGIONS.map((r) => (
                                        <button
                                            key={r}
                                            type="button"
                                            onClick={() => toggleRegion(r)}
                                            className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${(form.regions ?? []).includes(r)
                                                    ? "bg-primary-700 text-white border-primary-700"
                                                    : "bg-gray-50 text-gray-600 border-gray-200 hover:border-primary-400"
                                                }`}
                                        >
                                            {r}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <DistrictCoverageField
                                value={form.districtCoverage ?? []}
                                onChange={(value) => set("districtCoverage", value)}
                                inputClass={inputClass}
                            />
                        </div>
                    </div>

                    {/* Related content */}
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <h2 className="font-bold text-gray-900 text-sm mb-4">Related Content</h2>
                        <div className="space-y-4">
                        </div>
                    </div>
                </div>

                {/* ── Sidebar ── */}
                <div className="space-y-4">
                    {/* Visibility */}
                    <div className="bg-white rounded-xl border border-gray-200 p-5">
                        <h3 className="font-bold text-gray-900 text-sm mb-4">Visibility</h3>
                        <div className="space-y-3">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={!!form.published} onChange={(e) => set("published", e.target.checked)} className="w-4 h-4 rounded accent-primary-700" />
                                <span className="text-sm text-gray-700">Published (visible on public site)</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={!!form.featured} onChange={(e) => set("featured", e.target.checked)} className="w-4 h-4 rounded accent-primary-700" />
                                <span className="text-sm text-gray-700">Featured (shown on homepage slider)</span>
                            </label>
                        </div>
                    </div>

                     <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="mb-3 text-sm font-bold text-gray-900">
              Summary
            </h3>

            <dl className="space-y-2 text-xs">
            </dl>
          </section>

                    {/* Logo preview card */}
                    {form.logo && (
                        <div className="bg-white rounded-xl border border-gray-200 p-5">
                            <h3 className="font-bold text-gray-900 text-sm mb-3">Logo Preview</h3>
                            <div className="flex items-center justify-center bg-gray-50 rounded-lg p-4 border border-gray-100 h-24">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={form.logo} alt="Community logo" className="max-h-full max-w-full object-contain" />
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full py-2.5 bg-primary-700 text-white text-sm font-bold rounded-lg hover:bg-primary-800 transition-colors disabled:opacity-50"
                        >
                            {saving ? "Saving…" : mode === "new" ? "Create Community" : "Save Changes"}
                        </button>
                        {mode === "edit" && (
                            <Link
                                href={`/community/${community.slug}`}
                                target="_blank"
                                className="w-full py-2 border border-gray-200 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors text-center"
                            >
                                Preview Public Page →
                            </Link>
                        )}
                        <Link href="/admin/communities" className="w-full py-2 text-gray-400 hover:text-gray-600 text-sm text-center transition-colors">
                            ← Back to Community
                        </Link>
                        {mode === "edit" && (
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={handleDelete}
                                className="w-full py-2 text-red-500 hover:text-red-700 border border-red-100 hover:border-red-300 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                            >
                                {deleting ? "Deleting…" : "Delete Community"}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </form>
    );
}
