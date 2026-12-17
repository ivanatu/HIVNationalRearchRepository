import type { Metadata } from "next";
import { Tags } from "lucide-react";
import { getTaxonomy } from "@/lib/data/taxonomy";
import TaxonomyEditor from "./TaxonomyEditor";
import { requireRole } from "@/lib/permissions";
import { redirect } from "next/navigation";
export const metadata: Metadata={title:"Taxonomy"};
export default async function TaxonomyPage(){
  try { await requireRole(["SUPER_ADMIN","ADMIN"]); } catch { redirect("/unauthorized"); }
  const taxonomy=await getTaxonomy();
  return <div className="space-y-6"><div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700"><Tags className="h-5 w-5"/></div><div><h1 className="text-2xl font-bold text-gray-900">Taxonomy</h1><p className="mt-0.5 text-sm text-gray-500">Manage shared classifications used throughout the platform.</p></div></div><TaxonomyEditor initial={taxonomy}/></div>
}
