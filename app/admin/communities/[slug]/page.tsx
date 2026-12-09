import { getCommunityBySlug } from "@/lib/data/communities";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import AdminCommunityForm from "@/components/admin/AdminCommunityForm";

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    if (slug === "new") return { title: "New Community" };
    const community = await getCommunityBySlug(slug);
    return { title: community ? `Edit: ${community.name}` : "Community Not Found" };
}

export default async function AdminCommunityEditPage({ params }: Props) {
    const { slug } = await params;

    if (slug === "new") {
        return (
            <div>
                <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
                    <Link href="/admin/communities" className="hover:text-primary-700">Community</Link>
                    <span>/</span>
                    <span className="text-gray-800 font-medium">New Community</span>
                </nav>
                <h1 className="text-2xl font-bold text-gray-900 mb-6">New Community</h1>
                <AdminCommunityForm
                    community={{}}
                    mode="new"
                />
            </div>
        );
    }

    const community = await getCommunityBySlug(slug);
    if (!community) notFound();

    return (
        <div>
            <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
                <Link href="/admin/communities" className="hover:text-primary-700">Community</Link>
                <span>/</span>
                <span className="text-gray-800 font-medium truncate max-w-xs">{community.name}</span>
            </nav>

            {/* Header with logo if available */}
            <div className="flex items-center gap-4 mb-6">
                {community.logo && (
                    <div className="w-12 h-12 rounded-xl border border-gray-100 bg-white p-1.5 shrink-0 flex items-center justify-center shadow-sm">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={community.logo} alt="" className="max-h-full max-w-full object-contain" />
                    </div>
                )}
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Edit Community</h1>
                    <p className="text-sm text-gray-500">{community.type}</p>
                </div>
            </div>

            <AdminCommunityForm
                community={community}
                mode="edit"
                />
        </div>
    );
}
