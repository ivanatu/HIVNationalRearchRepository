"use client";

import { useState } from "react";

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

interface NewCommunity {
    name: string;
    type: string;
    summary: string;
    website: string;
    email: string;
    phone: string;
}

interface Props {
    initialName?: string;          // pre-fill name from query the user typed
    onCreated: (slug: string, name: string) => void;
    onCancel: () => void;
}

export default function CommunityCreatePanel({ initialName = "", onCreated, onCancel }: Props) {
    const [form, setForm] = useState<NewCommunity>({
        name: initialName,
        type: COMMUNITY_TYPES[0],
        summary: "",
        website: "",
        email: "",
        phone: "",
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const set = (k: keyof NewCommunity, v: string) => setForm((p) => ({ ...p, [k]: v }));

    const inputClass =
        "w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-100";
    const labelClass = "block text-xs font-semibold text-gray-600 mb-1";

    const handleSubmit = async () => {
        if (!form.name.trim()) { setError("Community name is required."); return; }
        setSaving(true);
        setError(null);

        try {
            const res = await fetch("/api/communities", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...form,
                    description: "",
                    logo: "",
                    regions: [],
                    districtCoverage: [],
                    technologyIds: [],
                    themeIds: [],
                    featured: false,
                    published: true,
                }),
            });

            if (res.ok) {
                const data = await res.json();
                const slug = data.data?.slug ?? "";
                onCreated(slug, form.name);
            } else {
                const err = await res.json();
                setError(err.error ?? "Failed to create community.");
            }
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="mt-3 bg-blue-50 border border-blue-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-bold text-blue-900 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">+</span>
                    Create New Community
                </h4>
                <button type="button" onClick={onCancel} className="text-blue-400 hover:text-blue-700 text-lg leading-none">×</button>
            </div>

            {error && (
                <p className="mb-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">✗ {error}</p>
            )}

            <div className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                        <label className={labelClass}>Name *</label>
                        <input
                            type="text"
                            className={inputClass}
                            value={form.name}
                            onChange={(e) => set("name", e.target.value)}
                            placeholder="Organisation name"
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Type *</label>
                        <select className={inputClass} value={form.type} onChange={(e) => set("type", e.target.value)}>
                            {COMMUNITY_TYPES.map((t) => <option key={t}>{t}</option>)}
                        </select>
                    </div>
                </div>

                <div>
                    <label className={labelClass}>Summary</label>
                    <textarea
                        className={inputClass}
                        rows={2}
                        value={form.summary}
                        onChange={(e) => set("summary", e.target.value)}
                        placeholder="Brief description of this community"
                    />
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                        <label className={labelClass}>Website</label>
                        <input type="url" className={inputClass} value={form.website} onChange={(e) => set("website", e.target.value)} placeholder="https://..." />
                    </div>
                    <div>
                        <label className={labelClass}>Email</label>
                        <input type="email" className={inputClass} value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="info@organisation.org" />
                    </div>
                    <div>
                        <label className={labelClass}>Phone</label>
                        <input type="tel" className={inputClass} value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+256 ..." />
                    </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                    <button
                        type="button"
                        disabled={saving}
                        onClick={handleSubmit}
                        className="px-5 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                        {saving ? "Creating…" : "Create & Select Community"}
                    </button>
                    <button type="button" onClick={onCancel} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition-colors">
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}
