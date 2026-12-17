import Link from "next/link";
import { LayoutDashboard, Handshake, FileText, Inbox, Tags, Settings, Users, ClipboardCheck } from "lucide-react";
import type { UserRole } from "@/models/User";

const items = [
  ["Dashboard", "/admin", LayoutDashboard, ["SUPER_ADMIN","ADMIN","EDITOR","REVIEWER"]],
  ["Community", "/admin/communities", Handshake, ["SUPER_ADMIN","ADMIN","EDITOR"]],
  ["Resources", "/admin/resources", FileText, ["SUPER_ADMIN","ADMIN","EDITOR","SUBMITTER"]],
  ["Submissions", "/admin/submissions", Inbox, ["SUPER_ADMIN","ADMIN","REVIEWER"]],
  ["Reviewer Queue", "/admin/review", ClipboardCheck, ["SUPER_ADMIN","ADMIN","REVIEWER"]],
  ["Taxonomy", "/admin/taxonomy", Tags, ["SUPER_ADMIN","ADMIN"]],
  ["Site configuration", "/admin/site-config", Settings, ["SUPER_ADMIN","ADMIN"]],
  ["Users", "/admin/users", Users, ["SUPER_ADMIN","ADMIN"]],
] as const;

export function AdminNavigation({ role }: { role: UserRole }) {
  return <nav aria-label="Administration" className="space-y-1">
    {items.filter(([, , , roles]) => (roles as readonly string[]).includes(role)).map(([label, href, Icon]) => (
      <Link key={href} href={href} className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-primary-50 hover:text-primary-700">
        <Icon className="h-4 w-4 text-gray-400 transition group-hover:text-primary-700" />{label}
      </Link>
    ))}
  </nav>;
}
