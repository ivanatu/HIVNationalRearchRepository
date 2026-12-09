"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LogIn, LogOut, Menu, X, Send, LayoutDashboard } from "lucide-react";

const navLinks = [
  { href: "/resources", label: "Resources" },
  { href: "/thematic-areas", label: "Thematic Areas" },
  { href: "/community", label: "Community" },
  { href: "/about", label: "About" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const authenticated = status === "authenticated";
  return <header className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="flex h-16 items-center justify-between">
      <Link href="/" className="flex items-center gap-3"><img src="/uploads/logos/ug-log.jpg" alt="Uganda AIDS Commission" className="h-12 w-auto object-contain"/><div className="hidden sm:block"><div className="text-sm font-bold text-gray-900">Uganda HIV Research Repository</div><div className="text-xs text-gray-500">Uganda AIDS Commission</div></div></Link>
      <nav className="hidden items-center gap-1 lg:flex">{navLinks.map(l => <Link key={l.href} href={l.href} className={`rounded-md px-3 py-2 text-sm font-medium ${pathname.startsWith(l.href) ? "bg-primary-50 text-primary-700" : "text-gray-600 hover:bg-gray-50 hover:text-primary-700"}`}>{l.label}</Link>)}</nav>
      <div className="flex items-center gap-2">
        <Link href="/contact" title="Contact the Uganda AIDS Commission" className="hidden items-center gap-2 rounded-lg bg-primary-700 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-800 sm:inline-flex"><Send className="h-4 w-4"/><span className="hidden xl:inline">Contact Us</span></Link>
        {authenticated ? <><Link href="/admin" title="Administration" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"><LayoutDashboard className="h-4 w-4"/></Link><button title={`Logout ${session?.user?.name ?? ""}`} onClick={() => signOut({ callbackUrl: "/" })} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4"/></button></> : <Link href="/login" title="Login" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"><LogIn className="h-4 w-4"/></Link>}
        <button className="rounded-md p-2 text-gray-500 hover:bg-gray-100 lg:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X className="h-5 w-5"/> : <Menu className="h-5 w-5"/>}</button>
      </div>
    </div>{menuOpen && <div className="border-t border-gray-100 pb-4 pt-2 lg:hidden">{navLinks.map(l => <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block rounded-md px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">{l.label}</Link>)}</div>}</div>
  </header>;
}
