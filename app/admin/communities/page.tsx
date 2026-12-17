import { getAllCommunities } from "@/lib/data/communities";
import Link from "next/link";
import type { Metadata } from "next";
import { Handshake, Plus, ExternalLink, Pencil, MapPin } from "lucide-react";
import { requireRole } from "@/lib/permissions";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Manage Community" };

export default async function AdminCommunitiesPage() {
  try {
    await requireRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  } catch {
    redirect("/unauthorized");
  }
  const items = await getAllCommunities();
  const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name));
  const published = items.filter(p => p.published).length;
  const featured = items.filter(p => p.featured).length;
  return <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700"><Handshake className="h-5 w-5"/></div><div><h1 className="text-2xl font-bold text-gray-900">Community</h1><p className="mt-0.5 text-sm text-gray-500">Manage organisations contributing to Uganda’s HIV research ecosystem.</p></div></div></div>
      <Link href="/admin/communities/new" className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-800"><Plus className="h-4 w-4"/>New Community</Link>
    </div>
    <div className="grid gap-4 sm:grid-cols-3">
      {[['Total community',items.length],['Published',published],['Featured',featured]].map(([label,value]) => <div key={label} className="rounded-xl border border-gray-200 bg-white p-4"><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p><p className="mt-2 text-2xl font-bold text-gray-900">{value}</p></div>)}
    </div>
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <table className="responsive-table"><thead><tr><th>Community</th><th>Type</th><th>Coverage</th><th>Status</th><th>Featured</th><th>Actions</th></tr></thead>
      <tbody>{sorted.map(p => <tr key={p.id}>
        <td><div className="flex items-center gap-3">{p.logo ? <img src={p.logo} alt="" className="h-9 w-9 rounded-lg border border-gray-100 object-contain p-1"/> : <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-500"><Handshake className="h-4 w-4"/></div>}<div><div className="max-w-xs truncate text-sm font-semibold text-gray-900">{p.name}</div><div className="max-w-xs truncate text-xs text-gray-400">{p.summary || 'No summary provided'}</div></div></div></td>
        <td className="text-sm text-gray-600">{p.type || '—'}</td>
        <td><div className="flex items-center gap-1 text-xs text-gray-500"><MapPin className="h-3.5 w-3.5"/>{p.regions?.join(', ') || p.region || 'National'}</div></td>
        <td><span className={`rounded-full border px-2 py-1 text-xs font-semibold ${p.published ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-gray-200 bg-gray-50 text-gray-500'}`}>{p.published ? 'Published' : 'Draft'}</span></td>
        <td className="text-xs font-medium text-gray-500">{p.featured ? '★ Featured' : '—'}</td>
        <td><div className="flex items-center gap-2"><Link href={`/admin/communities/${p.slug}`} title="Edit" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-blue-600 hover:bg-blue-50"><Pencil className="h-3.5 w-3.5"/></Link><Link href={`/community/${p.slug}`} target="_blank" title="View public community page" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50"><ExternalLink className="h-3.5 w-3.5"/></Link></div></td>
      </tr>)}{!sorted.length && <tr><td colSpan={6} className="py-14 text-center text-sm text-gray-400">No community have been created yet.</td></tr>}</tbody></table>
    </div>
  </div>;
}
