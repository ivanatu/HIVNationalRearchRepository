import { getSiteConfig } from "@/lib/data/site-config";
import type { Metadata } from "next";
import { Settings, Image, BarChart3, Info } from "lucide-react";
import { requireRole } from "@/lib/permissions";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Site Configuration" };

export default async function AdminSiteConfigPage() {
  try {
    await requireRole(["SUPER_ADMIN", "ADMIN"]);
  } catch {
    redirect("/unauthorized");
  }
  const config = await getSiteConfig();

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700"><Settings className="h-5 w-5" /></div>
        <div><h1 className="text-2xl font-bold text-gray-900">Site Configuration</h1><p className="text-sm text-gray-500 mt-0.5">Manage homepage identity, hero content and platform statistics.</p></div>
      </div>

      {/* Hero section */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-5 shadow-card">
        <h2 className="flex items-center gap-2 font-bold text-gray-900 text-sm mb-4"><Image className="h-4 w-4 text-primary-700" /> Homepage Hero</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Title</label>
            <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 text-sm text-gray-700">{config.hero.title}</div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Subtitle</label>
            <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 text-sm text-gray-700">{config.hero.subtitle}</div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">CTA Label</label>
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 text-sm text-gray-700">{config.hero.ctaLabel}</div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">CTA URL</label>
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 text-sm text-gray-700">{config.hero.ctaUrl}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-5 shadow-card">
        <h2 className="flex items-center gap-2 font-bold text-gray-900 text-sm mb-4"><BarChart3 className="h-4 w-4 text-primary-700" /> Homepage Stats</h2>
        <div className="grid grid-cols-3 gap-4">
          {Object.entries(config.stats).map(([key, val]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{key}</label>
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 text-lg font-bold text-gray-800">{val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <p className="flex items-center gap-2 text-sm text-amber-700 font-semibold mb-1"><Info className="h-4 w-4" /> Read-Only in Prototype</p>
        <p className="text-xs text-amber-600 leading-relaxed">
          Site config editing via the UI will be enabled in Phase 2. For now, edit <code className="font-mono">data/site/config.json</code> directly to change these values. Changes take effect on next server restart.
        </p>
      </div> */}
    </div>
  );
}
